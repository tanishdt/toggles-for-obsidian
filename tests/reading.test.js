const {test}=require("node:test"),assert=require("node:assert/strict");
const {JSDOM}=require("jsdom"),MarkdownIt=require("markdown-it");
const {renderReading}=require("../reading");
function root(html){return new JSDOM('<div id="root">'+html+'</div>').window.document.getElementById("root");}
test("loose list with Obsidian bullet controls before paragraph, preserves real embed and title",()=>{
 const el=root('<ul><li class="is-collapsed"><span class="list-bullet"></span><p>[!toggle-h1] <b>Parent</b></p><p>Explanation</p><ul><li><div class="list-collapse-indicator"></div><p>[!toggle-h2] Child</p><pre>code</pre></li></ul></li><li>Sibling</li></ul>');
 const pre=el.querySelector("pre"),bold=el.querySelector("b");
 renderReading(el);
 const details=el.querySelectorAll("details");
 assert.equal(details.length,2);assert.equal(details[0].querySelector("summary").textContent,"Parent");
 assert.equal(details[0].querySelector("summary .tfo-title-text").getAttribute("aria-level"),"1");
 assert.equal(details[1].querySelector("summary").textContent,"Child");
 assert.equal(details[0].querySelector("b"),bold);
 assert.equal(details[1].querySelector("pre"),pre);
 assert.equal(el.querySelector(".is-collapsed"),null);
 assert.equal(el.querySelectorAll(".list-bullet,.list-collapse-indicator").length,0);
 assert.equal(el.lastElementChild.lastElementChild.textContent,"Sibling");
 assert.ok(!details[0].open&&!details[1].open);
 details[0].open=true;details[1].open=true;details[0].open=false;
 assert.equal(details[1].open,true);
 renderReading(el);assert.equal(el.querySelectorAll("details").length,2);
});
test("CommonMark nested seven levels, code blocks and empty titles",()=>{
 const md=new MarkdownIt();
 const text=Array.from({length:7},(_,i)=>"  ".repeat(i)+"- [!toggle"+(i?"-h"+i:"")+"] Title "+i).join("\n")+"\n              - child\n\n- unrelated";
 const el=root(md.render(text));renderReading(el);
 const all=[...el.querySelectorAll("details")];assert.equal(all.length,7);
 all.forEach((d,i)=>{assert.equal(d.querySelector("summary").textContent.trim(),"Title "+i);if(i)assert.ok(all[i-1].contains(d))});
 assert.equal(el.lastElementChild.lastElementChild.textContent.trim(),"unrelated");
});
test("tight list marker split into inline spans; preserve link identity and ordinary list",()=>{
 const el=root('<ul><li><span class="list-bullet"></span><span>[!toggle</span><span>-h4] </span><a href="#ref">Link</a><ul><li>child</li></ul></li><li>Normal [!toggle-h3] literal</li><li>Not a toggle<ul><li>[!toggle-h6] Nested</li></ul></li></ul>');
 const link=el.querySelector("a");let clicks=0;link.addEventListener("click",e=>{e.preventDefault();clicks++});
 renderReading(el);
 assert.equal(el.querySelectorAll("details").length,2);assert.equal(el.querySelector("summary").textContent,"Link");
 assert.equal(el.querySelector("summary a"),link);link.click();assert.equal(clicks,1);
 assert.match(el.textContent,/Normal \[!toggle-h3\] literal/);
 assert.match(el.querySelector("details .tfo-content").textContent,/child/);
});
test("postprocessor callback scoped to individual list item",()=>{
 const el=root('<ul><li>[!toggle-h5] Fifth<ul><li>child</li></ul></li></ul>');
 renderReading(el.querySelector("li"));assert.equal(el.querySelector("summary").textContent,"Fifth");
});
