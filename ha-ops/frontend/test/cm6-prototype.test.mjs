import assert from 'node:assert/strict';
import {DraftSession, decodeText, serialize, undo, redo, undoDepth, redoDepth, MAX_BYTES, RequestFence} from '../src/cm6-session.js';
const snapshot=(H,G)=>({ok:true,capability:'cm6-fixture-v1',identity:'test',path:'fixture.yaml',H,G});
const make=(H,G,direction)=>new DraftSession(snapshot(H,G),direction);
const apply=(s,spec)=>s.update(s.state.update(spec));
const target=s=>({get state(){return s.state;},dispatch(tr){s.update(tr);}});
for(const raw of ['', 'a', 'a\n', '\ufeffкириллица\t😀\r\n', 'x\r\ny\r\n', 'a\tb😀']) {
 const s=make('other\n',raw); assert.equal(serialize(s.state),raw);assert.equal(s.dirty,false);
 s.switchSource('G');assert.equal(serialize(s.state),raw);assert.equal(undoDepth(s.state),0);
 apply(s,s.replacement('other\n'));assert.equal(serialize(s.state),'other\n');
 assert.equal(undo(target(s)),true);assert.equal(serialize(s.state),raw);
 assert.equal(redo(target(s)),true);assert.equal(serialize(s.state),'other\n');
}
for(const raw of ['a\r\nb\n','a\rb','\ud800','\udfff','\0','x'.repeat(MAX_BYTES+1)])assert.throws(()=>decodeText(raw));
assert.equal(serialize(make('H','G','git-to-ha').state),'H');
for(const [H,G,want] of [['a\nx\nb\n','a\nb\n','a\nx\nb\n'],['a\nb\n','a\nx\nb\n','a\nb\n'],['a\nx\n','a\ny\n','a\nx\n'],['','a',''],['a','','a'],['a\nb','a\nx','a\nb'],['a\n','a','a\n'],['a','a\n','a']]) {
 const s=make(H,G);assert.equal(s.chunks.length,1);apply(s,s.acceptChunk(0));assert.equal(serialize(s.state),want);assert.equal(undoDepth(s.state),1);undo(target(s));assert.equal(serialize(s.state),G);redo(target(s));assert.equal(serialize(s.state),want);
}
const mixed=make('a\ninsert\nb\nreplace-H\nc\nd\ne\n','a\nb\nreplace-G\nc\nd\ne\n');
apply(mixed,mixed.acceptChunk(0));apply(mixed,mixed.acceptChunk(0));assert.equal(serialize(mixed.state),mixed.snapshot.H);
mixed.switchSource('G');apply(mixed,mixed.acceptChunk(0));apply(mixed,mixed.acceptChunk(0));assert.equal(serialize(mixed.state),mixed.snapshot.G);assert.equal(undoDepth(mixed.state),4);
undo(target(mixed));mixed.switchSource('H');assert.equal(redoDepth(mixed.state),1);apply(mixed,{changes:{from:0,insert:'manual\n'},userEvent:'input.type'});assert.equal(redoDepth(mixed.state),0);assert.equal(mixed.review,null);
const overlap=make('a\nsource\nb\n','a\ntarget\nb\n');apply(overlap,{changes:{from:3,to:5,insert:'MANUAL'},userEvent:'input.type'});const before=serialize(overlap.state),depth=undoDepth(overlap.state);assert.throws(()=>overlap.acceptChunk(0),/manual/);assert.equal(serialize(overlap.state),before);assert.equal(undoDepth(overlap.state),depth);
const partial=make('a\nlong changed block\nanother changed line\nz\n','a\nold\nother\nz\n');assert.throws(()=>partial.accept(4,8),/inside/);
const structured=make('header\nobject:\n  a: new\n  b: yes\nfooter\n','header\nobject:\n  a: old\n  b: no\nfooter\n');const range=structured.selectedLines(7,38);apply(structured,structured.accept(range.from,range.to));assert.equal(serialize(structured.state),structured.snapshot.H);
console.log('CM6 native history, bytes, mixed source, structured range and ambiguity assertions passed');

const same=make('same','same');apply(same,same.replacement('same'));assert.equal(undoDepth(same.state),0);assert.equal(same.revision,0);
const fence=new RequestFence(),a=make('a','b'),b=make('a','b');const old=fence.begin(a),fresh=fence.begin(a);assert.equal(old.signal.aborted,true);assert.equal(fence.current(old,a),false);assert.equal(fence.current(fresh,b),false);assert.equal(fence.current(fresh,a),true);apply(a,{changes:{from:0,insert:'x'},userEvent:'input.type'});assert.equal(fence.current(fresh,a),false);undo(target(a));assert.equal(fence.current(fresh,a),false);fence.cancel();
const adjacent=make('one: SOURCE\nkeep: x\ntwo: SOURCE\n','one: target\nkeep: x\ntwo: target\n');apply(adjacent,adjacent.acceptChunk(0));apply(adjacent,adjacent.acceptChunk(0));assert.equal(serialize(adjacent.state),adjacent.snapshot.H);

const boundary=make('a\nb\n','a\ntarget-only\nb\n');apply(boundary,boundary.accept(0,2));assert.equal(serialize(boundary.state),boundary.snapshot.G);assert.equal(undoDepth(boundary.state),0);apply(boundary,boundary.accept(2,4));assert.equal(serialize(boundary.state),boundary.snapshot.G);apply(boundary,boundary.acceptChunk(0));assert.equal(serialize(boundary.state),boundary.snapshot.H);
const grouped=make('source\nkeep one\nkeep two\nfooter\n','target\nkeep one\nkeep two\nfooter\n');
apply(grouped,{changes:{from:grouped.state.doc.length,insert:'typed A\n'},userEvent:'input.type'});
const typedA=serialize(grouped.state);apply(grouped,grouped.acceptChunk(0));const accepted=serialize(grouped.state);
apply(grouped,{changes:{from:grouped.state.doc.length,insert:'typed B\n'},userEvent:'input.type'});
const typedB=serialize(grouped.state);assert.equal(undoDepth(grouped.state),3);
undo(target(grouped));assert.equal(serialize(grouped.state),accepted);undo(target(grouped));assert.equal(serialize(grouped.state),typedA);undo(target(grouped));assert.equal(serialize(grouped.state),grouped.snapshot.G);
redo(target(grouped));redo(target(grouped));redo(target(grouped));assert.equal(serialize(grouped.state),typedB);
let refusal='';const limit=new DraftSession(snapshot('x','a'.repeat(MAX_BYTES)),'ha-to-git',[],reason=>refusal=reason);apply(limit,{changes:{from:0,insert:'b'},userEvent:'input.type'});assert.equal(serialize(limit.state).length,MAX_BYTES);assert.match(refusal,/exceeds/);assert.equal(undoDepth(limit.state),0);
const repeated=make('same\nblock\nsame\nNEW\nsame\nblock\n','same\nblock\nsame\nOLD\nsame\nblock\n');apply(repeated,repeated.acceptChunk(0));assert.equal(serialize(repeated.state),repeated.snapshot.H);
const timeoutFence=new RequestFence(),timed=timeoutFence.begin(make('a','b'));timeoutFence.controller.abort();assert.equal(timeoutFence.current(timed,timed.session),false);
const policyOnly=make('\ufeffa\r\n','a\n');apply(policyOnly,policyOnly.replacement(policyOnly.snapshot.H));assert.equal(serialize(policyOnly.state),'\ufeffa\r\n');assert.equal(undoDepth(policyOnly.state),1);undo(target(policyOnly));assert.equal(serialize(policyOnly.state),'a\n');redo(target(policyOnly));assert.equal(serialize(policyOnly.state),'\ufeffa\r\n');
// R1: line-presentation Chunk bounds can differ from actual relative Changes.
for(const [H,G] of [['\n\nx\n','\nx\n'],['\n\nrepeat\n','\nrepeat\n'],['\n',''],['','\n'],['same\n\nsame\n','same\nsame\n']]) {
 const s=make(H,G);for(let i=0;s.chunks.length&&i<20;i++)apply(s,s.acceptChunk(0));assert.equal(serialize(s.state),H);
}
const blankLines=make('\n\nx\n','\nx\n');apply(blankLines,blankLines.accept(0,2));assert.equal(serialize(blankLines.state),'\n\nx\n');
// Native commands create manual edits outside input/delete event families.
const {transposeChars,moveLineDown}=await import('@codemirror/commands');
const transposed=make('alpha: SOURCE\n','alpha: target\n');apply(transposed,{selection:{anchor:9}});transposeChars(target(transposed));assert.throws(()=>transposed.acceptChunk(0),/manual/);
const moved=make('a: SOURCE\nb: two\n','a: target\nb: two\n');apply(moved,{selection:{anchor:1}});moveLineDown(target(moved));assert.throws(()=>moved.acceptChunk(0),/manual/);
// Deterministic reconstruction across normalized blank/repeated/Unicode pairs.
let seed=17;const random=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
for(let i=0;i<1200;i++){const text=()=>Array.from({length:random(12)},()=>['a','b','😀','repeat',''][random(5)]).join('\n')+(random(2)?'\n':'');const H=text(),G=text(),s=make(H,G);for(let j=0;j<40&&s.chunks.length;j++)apply(s,s.acceptChunk(0));assert.equal(serialize(s.state),H);}
// Exercise actual asynchronous component methods without a browser or Lit stubs.
const {readFileSync}=await import('node:fs');
const componentSource=readFileSync(new URL('../src/cm6-prototype.js',import.meta.url),'utf8');
const method=(start,end,name)=>eval('({'+componentSource.slice(componentSource.indexOf('\n  '+start),componentSource.indexOf(end))+'})')[name];
const loadFixture=method('async loadFixture(','\n  linkScroll(','loadFixture');
const reviewDraft=method('async review()','\n  disconnectedCallback(','review');
const performAcceptance=method('perform(get)','\n  acceptLines(','perform');
const linkScroll=method('linkScroll(id)','\n  async review(','linkScroll');
const policy='regular UTF-8 text only; content only; no attributes or parent changes';
const richSnapshot=(id='one',caseName='representative')=>({...snapshot('source: a\n','target: a\n'),identity:id,case:caseName,metadata_policy:policy});
const context=()=>{
 const c={generation:0,busy:false,base:'http://fixture/',direction:'ha-to-git',requests:new RequestFence(),snapshot:richSnapshot(),message:'',stale:false};
 c.session=new DraftSession(c.snapshot);c.initialize=function(){this.session=new DraftSession(this.snapshot,this.direction);this.stale=false;this.busy=false;};return c;
};
const originalFetch=globalThis.fetch;
try {
 for(const dirty of [false,true])for(const discard of [false,true]) {
  const c=context();if(dirty)apply(c.session,{changes:{from:0,insert:'old: draft\n'},userEvent:'input.type'});
  let finish;globalThis.fetch=()=>new Promise(resolve=>finish=resolve);const owner=c.session;
  const pending=loadFixture.call(c,'json',discard);apply(owner,{changes:{from:0,insert:'new: while waiting\n'},userEvent:'input.type'});const exact=serialize(owner.state),depth=undoDepth(owner.state);
  finish({ok:true,json:async()=>richSnapshot('two','json')});await pending;
  assert.equal(c.session,owner);assert.equal(serialize(c.session.state),exact);assert.equal(undoDepth(c.session.state),depth);assert.match(c.message,/changed during/);
 }
 const stale=context();apply(stale.session,{changes:{from:0,insert:'dirty: draft\n'},userEvent:'input.type'});
 globalThis.fetch=async()=>({ok:true,json:async()=>richSnapshot('two')});await loadFixture.call(stale,'representative');assert.equal(stale.stale,true);let posts=0;globalThis.fetch=async()=>{posts++;throw Error('must not fetch')};await reviewDraft.call(stale);assert.equal(posts,0);assert.equal(stale.reviewResult,null);
 const hash=async text=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))).toString('hex');
 const responseFor=async c=>{
  const digest=await hash(serialize(c.session.state));return {ok:true,identity:c.snapshot.identity,case:c.snapshot.case,direction:c.direction,revision:c.session.revision,path:c.snapshot.path,metadata_policy:policy,digest,review_id:'draft-review:'+await hash(JSON.stringify([c.snapshot.identity,c.direction,c.snapshot.path,policy,c.session.revision,digest])),noop:true,diff:'',policy:'UTF-8 · LF · without BOM · with final newline',syntax:'valid',semantic_validation:'unavailable: isolated buffer; HA semantics and includes were not checked'};
 };
 const good=context(),valid=await responseFor(good);globalThis.fetch=async()=>({ok:true,json:async()=>valid});await reviewDraft.call(good);assert.ok(good.reviewResult);
 for(const delta of [{digest:'0'.repeat(64)},{path:'other.yaml'},{case:'json'},{metadata_policy:'other'},{review_id:'draft-review:'+'0'.repeat(64)},{extra:'unknown'}]){
  const c=context();globalThis.fetch=async()=>({ok:true,json:async()=>({...valid,...delta})});await reviewDraft.call(c);assert.equal(c.reviewResult,null);assert.match(c.message,/Invalid|match/);
 }
 const late=context(),lateValid=await responseFor(late),nativeDigest=crypto.subtle.digest;
 crypto.subtle.digest=function(...args){const result=nativeDigest.apply(this,args);apply(late.session,{changes:{from:0,insert:'new: during hash\n'},userEvent:'input.type'});return result;};
 try{globalThis.fetch=async()=>({ok:true,json:async()=>lateValid});await reviewDraft.call(late);assert.equal(late.reviewResult,null);}finally{crypto.subtle.digest=nativeDigest;}
} finally {globalThis.fetch=originalFetch;}
const oldRAF=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
globalThis.requestAnimationFrame=callback=>{callback();return 1;};globalThis.cancelAnimationFrame=()=>{};
try{for(const id of ['a','b']){const tall={scrollDOM:{scrollTop:800},state:{doc:{length:10000}},lineBlockAtHeight:()=>({from:0,top:0,height:1000})},short={scrollDOM:{scrollTop:0},state:{doc:{length:10000}},lineBlockAt:()=>({top:0,height:20})};const c={linked:true,session:{chunks:[]},upper:id==='a'?tall:short,lower:id==='a'?short:tall};linkScroll.call(c,id);assert.ok(short.scrollDOM.scrollTop>=0&&short.scrollDOM.scrollTop<20);}}finally{globalThis.requestAnimationFrame=oldRAF;globalThis.cancelAnimationFrame=oldCancel;}
const filtered={message:'before'};const rows=Array.from({length:4096},(_,i)=>'item_'+i);filtered.session=new DraftSession(snapshot(['new',...rows.slice(0,-1)].join('\n'),rows.join('\n')),'ha-to-git',[],reason=>filtered.message=reason);filtered.lower={dispatch:spec=>apply(filtered.session,spec)};performAcceptance.call(filtered,()=>filtered.session.acceptChunk(0));assert.equal(filtered.session.revision,0);assert.match(filtered.message,/exceeds/);assert.equal(undoDepth(filtered.session.state),0);
const noChange={message:'before',session:make('same','same')};noChange.lower={dispatch:spec=>apply(noChange.session,spec)};performAcceptance.call(noChange,()=>noChange.session.replacement('same'));assert.match(noChange.message,/No draft change/);
const firstUpdate=method('firstUpdated()','\n  initialize()','firstUpdated');
const originalWindow=globalThis.window;let registered,removed;
globalThis.window={addEventListener:(name,handler)=>{assert.equal(name,'beforeunload');registered=handler;},removeEventListener:(name,handler)=>{assert.equal(name,'beforeunload');removed=handler;}};
try {
 const c={session:make('a','b'),initialize(){}};firstUpdate.call(c);let prevented=false;const event={preventDefault(){prevented=true;}};registered(event);assert.equal(prevented,false);apply(c.session,{changes:{from:0,insert:'dirty'},userEvent:'move.character'});registered(event);assert.equal(prevented,true);assert.equal(event.returnValue,'');
 const disconnect=componentSource.slice(componentSource.indexOf('\n  disconnectedCallback()'),componentSource.indexOf('\n}\nconst markEffect'));
 const Detached=eval('(class extends (class {disconnectedCallback(){}}) {'+disconnect+'})');
 globalThis.cancelAnimationFrame=()=>{};const detached=new Detached();detached.beforeUnload=c.beforeUnload;detached.requests=new RequestFence();detached.disconnectedCallback();assert.equal(removed,registered);
}finally{globalThis.window=originalWindow;globalThis.cancelAnimationFrame=oldCancel;}
performAcceptance.call(filtered,()=>filtered.session.acceptChunk(0));assert.equal(filtered.session.revision,0);assert.match(filtered.message,/refused|exceeds/);
