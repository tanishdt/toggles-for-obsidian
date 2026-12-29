const {Plugin,EditorSuggest,editorLivePreviewField}=require("obsidian");
const {RangeSetBuilder,Prec}=require("@codemirror/state");
const {Decoration,EditorView,ViewPlugin,WidgetType,keymap}=require("@codemirror/view");
const {foldEffect,unfoldEffect,foldedRanges,foldService,codeFolding}=require("@codemirror/language");
const {parse,marker,commands,commandMatch,suggestions,indent}=require("./core");
const {renderReading}=require("./reading");
function live(state){return state.field(editorLivePreviewField,false)===true;}
function range(doc,line){const t=parse(line.text);if(!t)return null;let last=line.number;for(let n=line.number+1;n<=doc.lines;n++){const l=doc.line(n);if(!l.text.trim())continue;if(indent(l.text)<=t.indent)break;last=n;}return last===line.number?null:{from:line.to,to:doc.line(last).to};}
function isFolded(state,r){if(!r)return false;let found=false;foldedRanges(state).between(r.from,r.to,(from,to)=>{if(from===r.from&&to===r.to)found=true;});return found;}
class Arrow extends WidgetType{
 constructor(pos,level,closed,hasChildren){super();this.pos=pos;this.level=level;this.closed=closed;this.hasChildren=hasChildren;}
 eq(o){return this.pos===o.pos&&this.level===o.level&&this.closed===o.closed&&this.hasChildren===o.hasChildren;}
 toDOM(view){const b=document.createElement("button");b.type="button";b.className="tfo-arrow";b.textContent=this.closed?"▸":"▾";b.setAttribute("aria-label",this.closed?"Expand toggle":"Collapse toggle");b.setAttribute("aria-expanded",String(!this.closed));b.title=this.closed?"Expand toggle":"Collapse toggle";b.addEventListener("mousedown",e=>e.preventDefault());b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();const line=view.state.doc.lineAt(Math.min(this.pos,view.state.doc.length));const r=range(view.state.doc,line);if(r)view.dispatch({effects:isFolded(view.state,r)?unfoldEffect.of(r):foldEffect.of(r)});else{view.dispatch({selection:{anchor:line.to}});view.focus();}});return b;}
 ignoreEvent(){return true;}
}
function decorations(view){if(!live(view.state))return Decoration.none;const ranges=[],seen=new Set();for(const v of view.visibleRanges){let n=view.state.doc.lineAt(v.from).number;for(;n<=view.state.doc.lines;n++){const l=view.state.doc.line(n);if(l.from>v.to)break;if(seen.has(l.number))continue;seen.add(l.number);const p=parse(l.text);if(!p)continue;const r=range(view.state.doc,l);ranges.push(Decoration.line({attributes:{class:"tfo-line tfo-level-"+p.level}}).range(l.from));const match=/^[\t ]*/.exec(l.text)[0];ranges.push(Decoration.replace({widget:new Arrow(l.from,p.level,isFolded(view.state,r),!!r)}).range(l.from+match.length,l.from+p.prefix.length));}}return Decoration.set(ranges,true);}
const editorView=ViewPlugin.fromClass(class{constructor(v){this.decorations=decorations(v);}update(u){if(u.docChanged||u.viewportChanged||u.transactions.length)this.decorations=decorations(u.view);}}, {decorations:v=>v.decorations,provide:p=>EditorView.atomicRanges.of(v=>v.plugin(p)?.decorations||Decoration.none)});
function enter(view){if(!live(view.state)||view.state.selection.ranges.length!==1)return false;const s=view.state.selection.main;if(!s.empty)return false;const l=view.state.doc.lineAt(s.head);const p=parse(l.text);if(!p||s.head!==l.to)return false;const r=range(view.state.doc,l);if(isFolded(view.state,r)){view.dispatch({effects:unfoldEffect.of(r)});}const prefix=l.text.match(/^[\t ]*/)[0]+"  - ";view.dispatch({changes:{from:l.to,insert:"\n"+prefix},selection:{anchor:l.to+1+prefix.length},scrollIntoView:true});return true;}
class Slash extends EditorSuggest{
 constructor(app){super(app);this.limit=20;}
 onTrigger(cursor,editor){const line=editor.getLine(cursor.line);const m=commandMatch(line,cursor.ch);if(m&&/^\s*\/[^\s]*$/.test(line.slice(0,cursor.ch))){
  // TypeBetter can own the slash menu. Defer only when its bridge confirms
  // that it can actually display these commands in the current settings.
  try{const host=this.app.plugins?.getPlugin?.("typebetter")??this.app.plugins?.plugins?.typebetter;if(host?.handlesTogglesSlash?.()===true)return null;}catch{}
 }return m?{start:{line:cursor.line,ch:m.start},end:cursor,query:m.query}:null;}
 getSuggestions(ctx){return suggestions(ctx.query);}
 renderSuggestion(c,el){el.createEl("div",{text:c.name,cls:"tfo-suggestion"});}
 selectSuggestion(c){if(!this.context)return;const {editor,start,end}=this.context;const typed=editor.getLine(start.line);const m=commandMatch(typed,end.ch);if(!m||m.start!==start.ch||!suggestions(m.query).some(s=>s.level===c.level))return;const text="- "+marker(c.level);editor.replaceRange(text,start,end);editor.setCursor({line:start.line,ch:start.ch+text.length});}
}
module.exports=class TogglesPlugin extends Plugin{
 getToggleSlashEntries(){return commands.map(c=>({name:c.name,level:c.level,insert:"- "+marker(c.level)}));}
 onload(){this.registerEditorSuggest(new Slash(this.app));this.registerEditorExtension([codeFolding(),editorView,foldService.of((state,from)=>{if(!live(state))return null;return range(state.doc,state.doc.lineAt(from));}),Prec.high(keymap.of([{key:"Enter",run:enter}]))]);this.registerMarkdownPostProcessor(renderReading);for(const c of commands)this.addCommand({id:"insert-"+c.key.replaceAll(" ","-"),name:"Insert "+c.name,editorCallback:(editor)=>{const cursor=editor.getCursor();const l=editor.getLine(cursor.line);const pre=l.match(/^[\t ]*/)[0];if(l.trim()){editor.replaceRange("\n"+pre+"- "+marker(c.level),{line:cursor.line,ch:l.length});editor.setCursor({line:cursor.line+1,ch:pre.length+2+marker(c.level).length});}else{const text=pre+"- "+marker(c.level);editor.replaceRange(text,{line:cursor.line,ch:0},{line:cursor.line,ch:l.length});editor.setCursor({line:cursor.line,ch:text.length});}}});}
};
