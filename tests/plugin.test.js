const test=require("node:test"),assert=require("node:assert/strict"),Module=require("node:module");
const {StateField}=require("@codemirror/state");
const {JSDOM}=require("jsdom");
const original=Module._load;
class Plugin{constructor(app){this.app=app;this.commands=[];}registerEditorSuggest(s){this.suggest=s;}registerEditorExtension(s){this.extension=s;}registerMarkdownPostProcessor(s){this.reading=s;}addCommand(s){this.commands.push(s);}}
class EditorSuggest{constructor(app){this.app=app;}}
Module._load=function(name,...args){if(name==="obsidian")return {Plugin,EditorSuggest,editorLivePreviewField:StateField.define({create:()=>true,update:v=>v})};return original.call(this,name,...args)};
let Toggles;try{Toggles=require("../main");}finally{Module._load=original;}
function editor(line){return {line,cursor:null,getLine(){return this.line;},replaceRange(s,a,b){this.line=this.line.slice(0,a.ch)+s+this.line.slice(b.ch);},setCursor(c){this.cursor=c;}};}
test("production plugin registers 7 commands and search inserts each one with proper cursor and indentation",()=>{
 const p=new Toggles({});p.onload();assert.equal(p.commands.length,7);
 const e=editor("/toggle"),s=p.suggest;
 const r=s.onTrigger({line:0,ch:7},e);
 const items=s.getSuggestions(r);assert.deepEqual(items.map(x=>x.name),["Toggle",...Array.from({length:6},(_,i)=>"H"+(i+1)+" Toggle")]);
 const doc=new JSDOM().window.document;
 for(const item of items){
  const row=doc.createElement("div");row.createEl=function(tag,o){const el=doc.createElement(tag);el.textContent=o.text;this.append(el);return el;};s.renderSuggestion(item,row);assert.equal(row.textContent,item.name);
  const current=editor("  - /toggle");const cursor={line:0,ch:11};s.context={editor:current,...s.onTrigger(cursor,current)};
  s.selectSuggestion(item);
  const expected="  - [!toggle"+(item.level?"-h"+item.level:"")+"] ";
  assert.equal(current.line,expected);assert.equal(current.cursor.ch,expected.length);
 }
});
test("TypeBetter cooperation only when actual bridge is active",()=>{
 for(const active of [true,false]){
  const p=new Toggles({plugins:{getPlugin:()=>({handlesTogglesSlash:()=>active})}});p.onload();const e=editor("/toggle");
  const r=p.suggest.onTrigger({line:0,ch:7},e);assert.equal(r===null,active);
  assert.equal(p.getToggleSlashEntries().length,7);
  const bullet=editor("  - /toggle");
  assert.ok(p.suggest.onTrigger({line:0,ch:11},bullet));
 }
});
