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

// Proposed/Included domain behavior uses the same native state and history.
const {ProposedSession,changes}=await import('../src/cm6-proposed.js');
const pair=(S,T,id='base',direction='ha-to-git')=>({...snapshot(direction==='ha-to-git'?S:T,direction==='ha-to-git'?T:S),identity:id,case:'universal',path:'universal.yaml',metadata_policy:'regular UTF-8 text only; content only; no attributes or parent changes'});
const S='light: on\ncontext: unchanged\n\nname: new\nmanual: base\n',T='light: off\ncontext: unchanged\n\nname: old\nmanual: base\n';
for(const direction of ['ha-to-git','git-to-ha']){
 const s=new ProposedSession(pair(S,T,'base',direction),direction);const [a,b]=s.proposed;apply(s,s.move('source',a.key,s.token()));apply(s,s.move('source',s.proposed.find(x=>x.from===b.from).key,s.token()));
 apply(s,{changes:{from:s.state.doc.length,insert:'manual_tail: keep\n'},userEvent:'input.type'});const included=s.included.find(x=>x.from===a.from);apply(s,s.move('result',included.key,s.token()));assert.ok(serialize(s.state).includes('light: off'));assert.ok(serialize(s.state).includes('name: new'));assert.ok(serialize(s.state).includes('manual_tail: keep'));assert.ok(s.proposed.some(x=>x.from===a.from));
 const stale=s.token(),block=s.proposed[0];apply(s,{changes:{from:s.state.doc.length,insert:'more: keep\n'},userEvent:'input.type'});assert.throws(()=>s.move('source',block.key,stale),/changed/);
 for(const manual of [false,true]){
  const oldT='x: 0\ncontext: keep\ny: 0\n',oldS='x: 1\ncontext: keep\ny: 0\n',c=new ProposedSession(pair(oldS,oldT,'one',direction),direction);
  if(manual)apply(c,{changes:{from:3,to:4,insert:'2'},userEvent:'input.type'});else apply(c,c.move('source',c.proposed[0].key,c.token()));
  const exact=serialize(c.state),state=c.state,depth=undoDepth(c.state),fresh=pair('x: 3\ncontext: keep\ny: 0\n',oldT,'two',direction);assert.equal(c.reload(fresh),c);assert.ok(c.conflict);assert.equal(serialize(c.state),exact);assert.equal(c.state,state);assert.equal(undoDepth(c.state),depth);assert.equal(c.latestSnapshot.identity,'two');
  c.reload({...fresh,identity:'three'});assert.equal(serialize(c.state),exact);assert.equal(c.latestSnapshot.identity,'three');const reset=c.reset(c.resetToken());assert.equal(serialize(reset.state),oldT);assert.equal(reset.conflict,'');assert.equal(reset.included.length,0);assert.equal(reset.snapshot.identity,'three');
 }
 const d=new ProposedSession(pair('x: 1\ncontext: keep\ny: 0\n','x: 0\ncontext: keep\ny: 0\n','a',direction),direction);apply(d,d.move('source',d.proposed[0].key,d.token()));const original=d.state;
 assert.equal(d.reload(pair('x: 1\ncontext: keep\ny: 3\n',d.target,'b',direction)),d);assert.equal(d.conflict,'');assert.equal(d.state,original);assert.equal(d.proposed.length,1);
 const rebased=d.reload(pair('x: 1\ncontext: keep\ny: 3\n','x: 0\ncontext: keep\ny: 4\n','c',direction));assert.equal(rebased.conflict,'');assert.ok(serialize(rebased.state).includes('x: 1'));assert.ok(serialize(rebased.state).includes('y: 4'));
 const choice=rebased.resetToken();apply(rebased,{changes:{from:0,insert:'edit: newer\n'},userEvent:'input.type'});assert.throws(()=>rebased.reset(choice),/confirm/);
}
const manualOnly=new ProposedSession(pair('a: 0\nb: 0\n','a: 0\nb: 0\n'));apply(manualOnly,{changes:{from:3,to:4,insert:'2'},userEvent:'move.character'});assert.equal(manualOnly.proposed.length,0);assert.equal(manualOnly.included.length,1);apply(manualOnly,manualOnly.move('result',manualOnly.included[0].key,manualOnly.token()));assert.equal(serialize(manualOnly.state),manualOnly.target);
for(const [a,b]of [['','x'],['x',''],['\n\nx\n','\nx\n'],['repeat\nrepeat','repeat']])assert.doesNotThrow(()=>changes(a,b));
const {EditorState}=await import('@codemirror/state');
const bounded=new ProposedSession(pair('x: 1\ncontext: keep\ny: 0\n','x: 0\ncontext: keep\ny: 0\n'));
apply(bounded,bounded.move('source',bounded.proposed[0].key,bounded.token()));bounded.events=300;
const seeded=bounded.reload(pair('x: 1\ncontext: keep\ny: 0\n','x: 0\ncontext: keep\ny: 4\n','fresh'),[EditorState.transactionFilter.of(tr=>tr.docChanged?[]:tr)]);
assert.equal(seeded.conflict,'');assert.equal(serialize(seeded.state),'x: 1\ncontext: keep\ny: 4\n');
const domainGrouped=new ProposedSession(pair('name: NEW\nextra: added\ncontext: same\n','name: old\ncontext: same\n'));const group=domainGrouped.proposedBlocks[0];apply(domainGrouped,domainGrouped.moveBlock('source',group.key,domainGrouped.token()));assert.equal(undoDepth(domainGrouped.state),1);assert.equal(serialize(domainGrouped.state),domainGrouped.sourceRaw);
const inverseT='value: blue with a long unchanged region before square\n',inverseS=inverseT.replace('blue','green');
const inverse=new ProposedSession(pair(inverseS,inverseT));apply(inverse,inverse.moveBlock('source',inverse.proposedBlocks[0].key,inverse.token()));const square=inverse.state.doc.toString().indexOf('square');apply(inverse,{changes:{from:square,to:square+6,insert:'circle'},userEvent:'input.type'});const acceptedBlock=inverse.includedBlocks.find(b=>b.parts.some(p=>p.insert==='green'));assert.ok(acceptedBlock);apply(inverse,inverse.moveBlock('result',acceptedBlock.key,inverse.token()));assert.equal(serialize(inverse.state),inverseT.replace('square','circle'));
// Actual component async methods retain ownership around reload and confirmation.
const {readFileSync}=await import('node:fs');const sourceUI=readFileSync(new URL('../src/cm6-prototype.js',import.meta.url),'utf8');
const uiMethod=(name,next)=>eval('({'+sourceUI.slice(sourceUI.indexOf('\n  '+name),sourceUI.indexOf('\n  '+next))+'})')[name.split('(')[0].replace('async ','')];
const reloadFile=uiMethod('async reloadFile()','async review()'),confirmReset=uiMethod('confirmReset()','async reloadFile()'),changeDirection=uiMethod('changeDirection(e)','openReset()');
const ui=()=>{const c={direction:'ha-to-git',generation:0,busy:false,requests:new RequestFence(),base:'http://fixture/',session:new ProposedSession(pair(S,T)),extensions:()=>[],message:'',refresh(){this.stale=!!this.session.conflict;this.reviewResult=null;},install(session){this.session=session;this.snapshot=session.snapshot;this.busy=false;this.generation++;this.refresh();}};c.snapshot=c.session.snapshot;return c;};
const priorFetch=globalThis.fetch;
try{
 const c=ui();let finish;globalThis.fetch=()=>new Promise(resolve=>finish=resolve);const pending=reloadFile.call(c);apply(c.session,{changes:{from:0,insert:'new: while reading\n'},userEvent:'input.type'});const exact=serialize(c.session.state),state=c.session.state;finish({ok:true,json:async()=>pair(S,T.replace('manual: base','manual: fresh'),'new')});await pending;assert.equal(serialize(c.session.state),exact);assert.equal(c.session.state,state);assert.equal(c.busy,false);
 const clean=ui();let opens=0;clean.openReset=()=>opens++;changeDirection.call(clean,{detail:{value:'git-to-ha'},target:{value:'git-to-ha'}});assert.equal(clean.direction,'git-to-ha');assert.equal(opens,0);
 const reset=ui();apply(reset.session,reset.session.move('source',reset.session.proposed[0].key,reset.session.token()));reset.resetChoice={...reset.session.resetToken(),generation:reset.generation,direction:reset.direction};apply(reset.session,{changes:{from:0,insert:'newer: edit\n'},userEvent:'input.type'});const kept=serialize(reset.session.state);confirmReset.call(reset);assert.equal(serialize(reset.session.state),kept);assert.match(reset.message,/confirm/);
 const success=ui();apply(success.session,success.session.move('source',success.session.proposed[0].key,success.session.token()));globalThis.fetch=async()=>({ok:true,json:async()=>pair(S,T.replace('manual: base','manual: fresh'),'new')});await reloadFile.call(success);assert.equal(success.busy,false);assert.ok(serialize(success.session.state).includes('light: on'));assert.ok(serialize(success.session.state).includes('manual: fresh'));
}finally{globalThis.fetch=priorFetch;}
for(const direction of ['ha-to-git','git-to-ha']){
 const oldT='word: original\ncontext: keep\n',oldS='word: replacement\ncontext: keep\n',c=new ProposedSession(pair(oldS,oldT,'inside',direction),direction);apply(c,c.moveBlock('source',c.proposedBlocks[0].key,c.token()));const exact=serialize(c.state),state=c.state;c.reload(pair('word: rePLACEDment\ncontext: keep\n',oldT,'inside-new',direction));assert.ok(c.conflict);assert.equal(c.state,state);assert.equal(serialize(c.state),exact);
 const empty=new ProposedSession(pair('new: source\ntail: keep\n','tail: keep\n','empty',direction),direction);apply(empty,{changes:{from:0,insert:'manual: keep\n'},userEvent:'input.type'});const retained=serialize(empty.state);empty.reload(pair('new: changed\ntail: keep\n','tail: keep\n','new-empty',direction));assert.ok(empty.conflict);assert.equal(serialize(empty.state),retained);
 const equal=new ProposedSession(pair('x: 1\n','x: 0\n','equal',direction),direction);apply(equal,{changes:{from:3,to:4,insert:'2'},userEvent:'input.type'});const exactState=equal.state;equal.reload(pair('x: 2\n','x: 0\n','equal-new',direction));assert.equal(equal.conflict,'');assert.equal(equal.state,exactState);
}
// A→B native focus updates one active range without replacing widgets, text or scroll.
const {Decoration}=await import('@codemirror/view');const {StateEffect}=await import('@codemirror/state');const activeMark=StateEffect.define();
const selectBlock=uiMethod('selectBlock(key)','linkScroll(kind)');
const widgetDOM=eval('({'+sourceUI.slice(sourceUI.indexOf('\n  toDOM()'),sourceUI.indexOf('\n  ignoreEvent()'))+'})').toDOM;
const virtualNode=()=>{const classes=new Set(),listeners={};return {dataset:{},children:[],classes,listeners,set className(value){classes.clear();for(const name of value.split(' '))if(name)classes.add(name);},classList:{add:name=>classes.add(name),toggle:(name,on)=>on?classes.add(name):classes.delete(name)},addEventListener:(name,fn)=>listeners[name]=fn,append(node){this.children.push(node);}};};
const priorDocument=globalThis.document;globalThis.document={createElement:()=>virtualNode()};
try{
 const doc=EditorState.create({doc:'first\nsecond\n'}).doc,boxes=[],deleted=[{node:virtualNode(),position:0},{node:virtualNode(),position:6}];let mutations=0,marks;
 const blockA={key:'A',parts:[{from:0,to:5,insert:'FIRST'}]},blockB={key:'B',parts:[{from:6,to:12,insert:'SECOND'}]};
 const view={state:{doc},scrollDOM:{scrollTop:137},dom:{querySelectorAll:()=>deleted.map(x=>x.node)},posAtDOM:node=>deleted.find(x=>x.node===node).position,dispatch:spec=>{if(spec.changes)mutations++;marks=spec.effects.value;},requestMeasure:request=>request.write(request.read(view))};
 const owner={active:'A',session:{conflict:''},renderRoot:{querySelectorAll:()=>boxes},presentations:{source:{view,model:[blockA,blockB],actual:[{...blockA.parts[0],start:0,end:5},{...blockB.parts[0],start:6,end:12}]}},selectBlock(key){return selectBlock.call(this,key);}};
 const boxA=widgetDOM.call({owner,kind:'source',block:blockA}),boxB=widgetDOM.call({owner,kind:'source',block:blockB});boxes.push(boxA,boxB);const buttonA=boxA.children[0],buttonB=boxB.children[0];
 buttonA.listeners.focus();assert.equal(boxes.filter(x=>x.classes.has('active')).length,1);buttonB.listeners.focus();assert.equal(owner.active,'B');assert.equal(boxes.filter(x=>x.classes.has('active')).length,1);assert.equal(boxA.classes.has('active'),false);assert.equal(boxB.classes.has('active'),true);assert.equal(deleted.filter(x=>x.node.classes.has('active-block')).length,1);assert.equal(deleted[0].node.classes.has('active-block'),false);assert.equal(marks.size,1);assert.equal(view.scrollDOM.scrollTop,137);assert.equal(view.state.doc,doc);assert.equal(mutations,0);assert.equal(boxB.children[0],buttonB);assert.equal(boxA.children[0],buttonA);
}finally{globalThis.document=priorDocument;}
