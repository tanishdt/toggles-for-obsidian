"use strict";
const pattern = /^([\t ]*)[-*+]\s+\[!toggle(?:-h([1-6]))?\]\s*/i;
const readingPattern = /^\s*\[!toggle(?:-h([1-6]))?\]\s*/i;
const commands = [{key:"toggle",name:"Toggle",level:0}, ...[1,2,3,4,5,6].map(level=>({key:"toggle h"+level,name:"H"+level+" Toggle",level}))];
function indent(s){let n=0;for(const c of s.match(/^[\t ]*/)[0]) n=c==="\t"?n+4-n%4:n+1;return n;}
function parse(s){const m=pattern.exec(s);return m?{indent:indent(m[1]),prefix:m[0],level:Number(m[2]||0),title:s.slice(m[0].length)}:null;}
function marker(level){return "[!toggle"+(level?"-h"+level:"")+"] ";}
function toggleRange(lines,i){const p=parse(lines[i]||"");if(!p)return null;let last=i;for(let j=i+1;j<lines.length;j++){if(!lines[j].trim())continue;if(indent(lines[j])<=p.indent)break;last=j;}return last>i?{start:i,end:last}:null;}
function normalize(s){return s.toLowerCase().replace(/[-\s]+/g,"");}
function aliases(c){return c.level?[c.key,c.name,"toggle heading "+c.level,"heading "+c.level+" toggle","h"+c.level+"toggle","toggle"+c.level]:[c.key];}
function suggestions(query){const q=normalize(query);return commands.filter(c=>aliases(c).some(a=>normalize(a).startsWith(q)));}
function commandMatch(line,ch){
 const before=line.slice(0,ch);
 const m=/^([\t ]*)(?:([-*+]\s+))?\/([a-z0-9 -]*)$/i.exec(before);
 if(!m||line.slice(ch).trim()||!suggestions(m[3]).length)return null;
 return {start:m[1].length,end:ch,query:m[3].toLowerCase(),indent:m[1]};
}
module.exports={parse,indent,marker,toggleRange,commands,commandMatch,suggestions,readingPattern};
