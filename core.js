"use strict";
const pattern = /^([\t ]*)[-*+]\s+\[!toggle(?:-h([123]))?\]\s*/i;
const commands = [{key:"toggle",name:"Toggle",level:0}, ...[1,2,3].map(level=>({key:"toggle h"+level,name:"Toggle heading "+level,level}))];
function indent(s){let n=0;for(const c of s.match(/^[\t ]*/)[0]) n=c==="\t"?n+4-n%4:n+1;return n;}
function parse(s){const m=pattern.exec(s);return m?{indent:indent(m[1]),prefix:m[0],level:Number(m[2]||0),title:s.slice(m[0].length)}:null;}
function marker(level){return "[!toggle"+(level?"-h"+level:"")+"] ";}
function toggleRange(lines,i){const p=parse(lines[i]||"");if(!p)return null;let last=i;for(let j=i+1;j<lines.length;j++){if(!lines[j].trim())continue;if(indent(lines[j])<=p.indent)break;last=j;}return last>i?{start:i,end:last}:null;}
function commandMatch(line,ch){const before=line.slice(0,ch);const m=/^([\t ]*)(?:([-*+]\s+))?\/(toggle(?:[ -]h?[123]?)?|togg?l?e?|t?)?$/i.exec(before);if(!m)return null;return {start:m[1].length,end:ch,query:(m[3]||"").replace("-"," ").toLowerCase(),indent:m[1]};}
module.exports={parse,indent,marker,toggleRange,commands,commandMatch};
