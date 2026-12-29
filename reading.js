"use strict";
const {readingPattern}=require("./core");
const blocks=new Set(["UL","OL","P","BLOCKQUOTE","PRE","DIV","TABLE","HR","H1","H2","H3","H4","H5","H6","SECTION","FIGURE","DETAILS"]);
function isControl(n){return n.nodeType===1&&(n.classList.contains("list-bullet")||n.classList.contains("list-collapse-indicator")||n.classList.contains("collapse-indicator"));}
function isBlock(n){return n.nodeType===1&&blocks.has(n.tagName);}
// Obsidian may prepend list controls to either a tight list item or a loose
// list item's first paragraph. Only inspect the leading inline title, not a
// nested list or a later paragraph.
function titleNodes(li){
 const nodes=Array.from(li.childNodes);
 const first=nodes.find(n=>!isControl(n)&&(n.nodeType!==3||n.textContent.trim()));
 if(first?.nodeType===1&&first.tagName==="P"){
  return {lead:first,nodes:Array.from(first.childNodes).filter(n=>!isControl(n))};
 }
 const inline=[];
 for(const n of nodes){if(isControl(n))continue;if(isBlock(n))break;inline.push(n);}
 return {lead:li,nodes:inline};
}
function textNodes(nodes){
 const out=[];
 function visit(n){if(n.nodeType===3)out.push(n);else if(n.nodeType===1&&!isControl(n))for(const child of n.childNodes)visit(child);}
 nodes.forEach(visit);return out;
}
function renderOne(li){
 if(li.dataset.tfoProcessed||li.closest("pre,code"))return;
 const {lead,nodes}=titleNodes(li);
 const texts=textNodes(nodes);
 const match=readingPattern.exec(texts.map(n=>n.textContent).join(""));
 if(!match)return;
 // Consume exactly the marker, even if a renderer split it across spans.
 let remaining=match[0].length;
 for(const n of texts){if(!remaining)break;const count=Math.min(remaining,n.textContent.length);n.textContent=n.textContent.slice(count);remaining-=count;}
 const doc=li.ownerDocument;
 const details=doc.createElement("details");details.className="tfo-details";
 const summary=doc.createElement("summary");summary.className="tfo-reading-title tfo-level-"+Number(match[1]||0);
 const title=doc.createElement("span");title.className="tfo-title-text";
 if(match[1]){title.setAttribute("role","heading");title.setAttribute("aria-level",match[1]);}
 const body=doc.createElement("div");body.className="tfo-content";
 // Move existing rendered DOM, preserving link handlers and embedded widgets.
 for(const n of nodes)title.appendChild(n);
 if(lead!==li)lead.remove();
 for(const n of Array.from(li.childNodes)){if(isControl(n))n.remove();else body.appendChild(n);}
 summary.appendChild(title);details.append(summary,body);
 li.classList.remove("is-collapsed");li.classList.add("tfo-reading");li.dataset.tfoProcessed="1";li.appendChild(details);
}
function renderReading(el){
 // Snapshot before moving nodes, so descendants stay independently clickable.
 // Handle a postprocessor callback scoped to a single LI, too.
 const lis=[...(el.matches?.("li")?[el]:[]),...el.querySelectorAll("li")];
 for(const li of lis)renderOne(li);
}
module.exports={renderReading};
