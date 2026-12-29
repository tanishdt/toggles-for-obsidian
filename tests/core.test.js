const t=require("node:test"),a=require("node:assert/strict"),{parse,marker,toggleRange,commandMatch,commands}=require("../core");
t("seven toggle kinds and aliases",()=>{for(const c of commands){const p=parse("- "+marker(c.level)+"Example");a.equal(p.level,c.level);a.equal(p.title,"Example");}});
t("same-level siblings and dedented content remain outside",()=>{const l=["- [!toggle] A","  - child","    - grandchild","","- [!toggle-h2] B","  - child","outside"];a.deepEqual(toggleRange(l,0),{start:0,end:2});a.deepEqual(toggleRange(l,4),{start:4,end:5});});
t("nested toggles",()=>{const l=["- [!toggle] outer","  - [!toggle-h3] inner","    - nested","  - sibling","end"];a.deepEqual(toggleRange(l,0),{start:0,end:3});a.deepEqual(toggleRange(l,1),{start:1,end:2});});
t("empty and unrelated lines",()=>{a.equal(toggleRange(["- [!toggle] empty","outside"],0),null);a.equal(parse("normal [!toggle] text"),null);});
t("slash command scopes",()=>{for(const q of ["/","/toggle","  /toggle h1","  - /toggle h3"])a.ok(commandMatch(q,q.length));a.equal(commandMatch("text /toggle",12),null);});
t("seven levels, exact slash labels and compatibility",()=>{
 a.deepEqual(commands.map(c=>c.name),["Toggle","H1 Toggle","H2 Toggle","H3 Toggle","H4 Toggle","H5 Toggle","H6 Toggle"]);
 a.equal(parse("- [!toggle-h6] End").level,6);
 a.equal(parse("- [!toggle-h7] Unsupported"),null);
 const {suggestions}=require("../core");
 a.equal(suggestions("toggle").length,7);
 for(let i=1;i<=6;i++){
  for(const q of ["toggle h"+i,"toggleh"+i,"h"+i+" toggle","toggle-heading-"+i])a.deepEqual(suggestions(q).map(c=>c.level),[i]);
  a.ok(commandMatch("  - /toggle h"+i,("  - /toggle h"+i).length));
 }
 a.equal(commandMatch("/notatoggle",11),null);
 a.equal(commandMatch("/toggle later",7),null);
});
