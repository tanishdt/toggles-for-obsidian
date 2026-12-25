const t=require("node:test"),a=require("node:assert/strict"),{parse,marker,toggleRange,commandMatch,commands}=require("../core");
t("four toggle kinds and aliases",()=>{for(const c of commands){const p=parse("- "+marker(c.level)+"Example");a.equal(p.level,c.level);a.equal(p.title,"Example");}});
t("same-level siblings and dedented content remain outside",()=>{const l=["- [!toggle] A","  - child","    - grandchild","","- [!toggle-h2] B","  - child","outside"];a.deepEqual(toggleRange(l,0),{start:0,end:2});a.deepEqual(toggleRange(l,4),{start:4,end:5});});
t("nested toggles",()=>{const l=["- [!toggle] outer","  - [!toggle-h3] inner","    - nested","  - sibling","end"];a.deepEqual(toggleRange(l,0),{start:0,end:3});a.deepEqual(toggleRange(l,1),{start:1,end:2});});
t("empty and unrelated lines",()=>{a.equal(toggleRange(["- [!toggle] empty","outside"],0),null);a.equal(parse("normal [!toggle] text"),null);});
t("slash command scopes",()=>{for(const q of ["/","/toggle","  /toggle h1","  - /toggle h3"])a.ok(commandMatch(q,q.length));a.equal(commandMatch("text /toggle",12),null);});
