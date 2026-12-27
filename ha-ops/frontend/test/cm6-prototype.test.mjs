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
const {ProposedSession,changes,normalizeLineSplices}=await import('../src/cm6-proposed.js');
const pair=(S,T,id='base',direction='ha-to-git')=>({...snapshot(direction==='ha-to-git'?S:T,direction==='ha-to-git'?T:S),identity:id,case:'universal',path:'universal.yaml',metadata_policy:'regular UTF-8 text only; content only; no attributes or parent changes'});
const S='light: on\ncontext: unchanged\n\nname: new\nmanual: base\n',T='light: off\ncontext: unchanged\n\nname: old\nmanual: base\n';
for(const direction of ['ha-to-git','git-to-ha']){
 const s=new ProposedSession(pair(S,T,'base',direction),direction);const [a,b]=s.proposed;apply(s,s.move('source',a.key,s.token()));apply(s,s.move('source',s.proposed.find(x=>x.from===b.from).key,s.token()));
 apply(s,{changes:{from:s.state.doc.length,insert:'manual_tail: keep\n'},userEvent:'input.type'});const included=s.included.find(x=>x.from===a.from);apply(s,s.move('result',included.key,s.token()));assert.ok(serialize(s.state).includes('light: off'));assert.ok(serialize(s.state).includes('name: new'));assert.ok(serialize(s.state).includes('manual_tail: keep'));assert.ok(s.proposed.some(x=>x.from===a.from));
 const stale=s.token(),block=s.proposed[0];apply(s,{changes:{from:s.state.doc.length,insert:'more: keep\n'},userEvent:'input.type'});assert.throws(()=>s.move('source',block.key,stale),/changed/);
 for(const manual of [false,true]){
  const oldT='x: 0\ncontext: keep\ny: 0\n',oldS='x: 1\ncontext: keep\ny: 0\n',c=new ProposedSession(pair(oldS,oldT,'one',direction),direction);
  if(manual)apply(c,{changes:{from:3,to:4,insert:'2'},userEvent:'input.type'});else apply(c,c.move('source',c.proposed[0].key,c.token()));
  const exact=serialize(c.state),state=c.state,depth=undoDepth(c.state),fresh=pair('x: 3\ncontext: keep\ny: 0\n',oldT,'two',direction);assert.equal(c.reload(fresh),c);assert.ok(c.conflict);assert.equal(serialize(c.state),exact);assert.equal(c.state.doc,state.doc);assert.equal(undoDepth(c.state),depth);assert.equal(c.latestSnapshot.identity,'two');
  c.reload({...fresh,identity:'three'});assert.equal(serialize(c.state),exact);assert.equal(c.latestSnapshot.identity,'three');const reset=c.reset(c.resetToken());assert.equal(serialize(reset.state),oldT);assert.equal(reset.conflict,'');assert.equal(reset.included.length,0);assert.equal(reset.snapshot.identity,'three');
 }
 const d=new ProposedSession(pair('x: 1\ncontext: keep\ny: 0\n','x: 0\ncontext: keep\ny: 0\n','a',direction),direction);apply(d,d.move('source',d.proposed[0].key,d.token()));const original=d.state;
 assert.equal(d.reload(pair('x: 1\ncontext: keep\ny: 3\n',d.target,'b',direction)),d);assert.equal(d.conflict,'');assert.equal(d.state.doc,original.doc);assert.equal(d.proposed.length,1);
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
const captureCandidate=uiMethod('captureCandidate()','suspend()');
const nativeSession=new DraftSession({...snapshot('source: omitted\n','\ufefftarget: retained\r\n'),capability:'cm6-native-v1',H_exists:true,G_exists:true});
apply(nativeSession,{changes:{from:nativeSession.state.doc.length,insert:'manual: selected\n'},userEvent:'input.type'});
const candidateOwner={session:nativeSession,busy:false,comparisonError:''};
const exactCandidate=captureCandidate.call(candidateOwner);
assert.equal(exactCandidate.result,serialize(nativeSession.state));assert.equal(exactCandidate.revision,nativeSession.revision);assert(Object.isFrozen(exactCandidate));
nativeSession.conflict='newer source overlap';assert.throws(()=>captureCandidate.call(candidateOwner),/resolve/);nativeSession.conflict='';
assert.throws(()=>new DraftSession({...snapshot('x','y'),capability:'invented-native-authority'}));
const reloadFile=uiMethod('async reloadFile()','async review()'),confirmReset=uiMethod('confirmReset()','async reloadFile()'),changeDirection=uiMethod('changeDirection(e)','openReset()');
const ui=()=>{const c={direction:'ha-to-git',generation:0,busy:false,requests:new RequestFence(),base:'http://fixture/',session:new ProposedSession(pair(S,T)),extensions:()=>[],message:'',refresh(){this.stale=!!this.session.conflict;this.reviewResult=null;},install(session){this.session=session;this.snapshot=session.snapshot;this.busy=false;this.generation++;this.refresh();}};c.snapshot=c.session.snapshot;return c;};
const priorCustomEvent=globalThis.CustomEvent;
globalThis.CustomEvent=class {constructor(type,options){this.type=type;this.detail=options.detail;}};
try {
 const c=ui();const delivered=[];c.dispatchEvent=event=>delivered.push(event);
 apply(c.session,{changes:{from:c.session.state.doc.length,insert:'manual: native reload\n'},userEvent:'input.type'});
 const exact=serialize(c.session.state),historyDepth=undoDepth(c.session.state);
 const fresh={...pair(S.replace('light: on','light: fresh source'),T,'native-fresh'),capability:'cm6-native-v1',H_exists:true,G_exists:true,ticket:'one',direction:'save'};
 c.nativeRead=async()=>fresh;
 await reloadFile.call(c);
 assert.equal(serialize(c.session.state),exact);assert.equal(undoDepth(c.session.state),historyDepth);
 assert.equal(c.session.snapshot.identity,'native-fresh');assert.equal(delivered.at(-1).type,'native-file-loaded');assert.equal(delivered.at(-1).detail,fresh);
} finally {globalThis.CustomEvent=priorCustomEvent;}
const priorFetch=globalThis.fetch;
try{
 const c=ui();let finish;globalThis.fetch=()=>new Promise(resolve=>finish=resolve);const pending=reloadFile.call(c);apply(c.session,{changes:{from:0,insert:'new: while reading\n'},userEvent:'input.type'});const exact=serialize(c.session.state),state=c.session.state;finish({ok:true,json:async()=>pair(S,T.replace('manual: base','manual: fresh'),'new')});await pending;assert.equal(serialize(c.session.state),exact);assert.equal(c.session.state,state);assert.equal(c.busy,false);
 const clean=ui();let opens=0;clean.openReset=()=>opens++;changeDirection.call(clean,{detail:{value:'git-to-ha'},target:{value:'git-to-ha'}});assert.equal(clean.direction,'git-to-ha');assert.equal(opens,0);
 const reset=ui();apply(reset.session,reset.session.move('source',reset.session.proposed[0].key,reset.session.token()));reset.resetChoice={...reset.session.resetToken(),generation:reset.generation,direction:reset.direction};apply(reset.session,{changes:{from:0,insert:'newer: edit\n'},userEvent:'input.type'});const kept=serialize(reset.session.state);confirmReset.call(reset);assert.equal(serialize(reset.session.state),kept);assert.match(reset.message,/confirm/);
 const success=ui();apply(success.session,success.session.move('source',success.session.proposed[0].key,success.session.token()));globalThis.fetch=async()=>({ok:true,json:async()=>pair(S,T.replace('manual: base','manual: fresh'),'new')});await reloadFile.call(success);assert.equal(success.busy,false);assert.ok(serialize(success.session.state).includes('light: on'));assert.ok(serialize(success.session.state).includes('manual: fresh'));
}finally{globalThis.fetch=priorFetch;}
for(const direction of ['ha-to-git','git-to-ha']){
 const oldT='word: original\ncontext: keep\n',oldS='word: replacement\ncontext: keep\n',c=new ProposedSession(pair(oldS,oldT,'inside',direction),direction);apply(c,c.moveBlock('source',c.proposedBlocks[0].key,c.token()));const exact=serialize(c.state),state=c.state;c.reload(pair('word: rePLACEDment\ncontext: keep\n',oldT,'inside-new',direction));assert.ok(c.conflict);assert.equal(c.state.doc,state.doc);assert.equal(serialize(c.state),exact);
 const empty=new ProposedSession(pair('new: source\ntail: keep\n','tail: keep\n','empty',direction),direction);apply(empty,{changes:{from:0,insert:'manual: keep\n'},userEvent:'input.type'});const retained=serialize(empty.state);empty.reload(pair('new: changed\ntail: keep\n','tail: keep\n','new-empty',direction));assert.ok(empty.conflict);assert.equal(serialize(empty.state),retained);
 const equal=new ProposedSession(pair('x: 1\n','x: 0\n','equal',direction),direction);apply(equal,{changes:{from:3,to:4,insert:'2'},userEvent:'input.type'});const exactState=equal.state;equal.reload(pair('x: 2\n','x: 0\n','equal-new',direction));assert.equal(equal.conflict,'');assert.equal(equal.state.doc,exactState.doc);
}
// Paired displays are disposable typed rows; they never become authoritative R.
const {pairedRows,resolveAnchor,commonHeights,MAX_DISPLAY_ROWS,MAX_DISPLAY_BYTES}=await import('../src/cm6-paired.js');
const {PairedRow,textSegments,estimateHeights}=await import('../src/cm6-paired-view.js');
const display=s=>pairedRows(s.targetText,s.proposedText,s.state.doc.toString(),s.proposedBlocks,s.includedBlocks);
const realText=(plan,kind)=>plan.rows.filter(row=>['neutral','added'].includes(row[kind].status)).map(row=>row[kind].raw).join('');
for(const [targetText,sourceText,resultText]of [
 ['','',''],['','x\n',''],['x\n','','x\n'],['\n','','\n'],['a','a\n','a'],['a\n','a','a\n'],
 ['one\ntwo\nthree\n','ONE\ntwo\nthree\n','one\ntwo\nTHREE\n'],
 ['same\nrepeat\nrepeat','new\nsame\nrepeat\nrepeat\n','same\nrepeat'],
 ['alpha: old\nbeta: old\n','alpha: source\nbeta: old\n','alpha: manual\nbeta: new\n']
]){
 const s=new ProposedSession(pair(sourceText,targetText));apply(s,s.replacement(resultText));const before=serialize(s.state),state=s.state,plan=display(s);
 assert.equal(realText(plan,'source'),s.proposedText);assert.equal(realText(plan,'result'),resultText);assert.equal(new Set(plan.rows.map(row=>row.key)).size,plan.rows.length);
 assert.equal(plan.rows.filter(row=>row.key.startsWith('t:')).length,EditorState.create({doc:targetText}).doc.lines);
 assert.equal(EditorState.create({doc:plan.displayDoc}).doc.lines,plan.rows.length);assert.equal(serialize(s.state),before);assert.equal(s.state,state);
 assert.ok(plan.rows.length<=MAX_DISPLAY_ROWS&&plan.bytes<=MAX_DISPLAY_BYTES);
 for(const row of plan.rows)for(const kind of ['source','result'])if(row[kind].status==='alignment'){assert.equal(row.targetLine,null);assert.deepEqual(row[kind].owners,[]);}
 if(s.proposedText==='')assert.equal(plan.rows.filter(row=>row.source.status==='added').length,0);
}
const sameLine='alpha value: 000'+' middle padding text now '.padEnd(25,' ')+'111 omega\n';assert.equal(sameLine.indexOf('000'),13);assert.equal(sameLine.indexOf('111'),41);
const multi=new ProposedSession(pair(sameLine,sameLine));apply(multi,{changes:[{from:13,to:16,insert:'ABC'},{from:41,to:44,insert:'XYZ'}],userEvent:'input.type'});
assert.equal(multi.includedBlocks.length,2);const multiPlan=display(multi),keys=multi.includedBlocks.map(block=>block.key),owned=multiPlan.rows.find(row=>row.result.status==='added');assert.equal(owned.result.owners.length,2);
for(const key of keys){assert.ok(multiPlan.blockRows.result.get(key).length);const content=textSegments(owned.result).filter(segment=>segment.keys.includes(key)).map(segment=>owned.result.text.slice(segment.from,segment.to)).join('');assert.ok(['ABC','XYZ'].includes(content));}
const second=multi.includedBlocks[1];apply(multi,multi.moveBlock('result',second.key,multi.token()));assert.equal(serialize(multi.state),sameLine.replace('000','ABC'));undo(target(multi));assert.equal(serialize(multi.state),sameLine.replace('000','ABC').replace('111','XYZ'));
let pairedSeed=111;const pairedRandom=n=>(pairedSeed=(Math.imul(pairedSeed,1664525)+1013904223)>>>0)%n;
for(let sample=0;sample<1200;sample++){
 const text=()=>Array.from({length:pairedRandom(12)},()=>['a','b','😀','repeat',''][pairedRandom(5)]).join('\n')+(pairedRandom(2)?'\n':'');
 const H=text(),G=text(),R=text(),s=new ProposedSession(pair(H,G));apply(s,s.replacement(R));const plan=display(s);
 assert.equal(realText(plan,'source'),s.proposedText);assert.equal(realText(plan,'result'),R);
 for(const kind of ['source','result'])for(const block of (kind==='source'?s.proposedBlocks:s.includedBlocks))assert.ok(plan.blockRows[kind].has(block.key));
}
assert.deepEqual(commonHeights([20,140,20],[80,40,20]),[80,140,20]);assert.deepEqual(commonHeights([20],[20]),[20]);
const anchorRows=[{key:'t:1',boundary:0},{key:'b:1:0',boundary:1},{key:'t:2',boundary:1}];assert.equal(resolveAnchor(anchorRows,{key:'t:2',boundary:1}),2);assert.equal(resolveAnchor(anchorRows,{key:'gone',boundary:1}),1);
const exactState=multi.state,exactR=serialize(exactState),planForView=display(multi),firstRow=planForView.rows[0],activeKey=keys[0],owner={active:activeKey,selectBlock(){}};
const widgetA=new PairedRow(owner,'result',firstRow,0,20,activeKey),widgetB=new PairedRow(owner,'result',firstRow,0,20,activeKey);assert.equal(widgetA.eq(widgetB),true);assert.equal(widgetA.estimatedHeight,20);assert.equal(Object.hasOwn(widgetA,'signature'),false);assert.equal(serialize(multi.state),exactR);assert.equal(multi.state,exactState);
assert.ok(estimateHeights(planForView.rows,390).every(height=>height>=20));
// Actual header selection and anchor methods update presentation only.
const selectBlock=uiMethod('selectBlock(key)','navigateBlock(kind, step)');
const control={active:'A',selected:{source:'A'},presentations:{source:{model:[{key:'A'},{key:'B'}]}},updateRows(){this.decorationsChanged=true;},requestUpdate(){},session:{state:exactState}};selectBlock.call(control,'B');assert.equal(control.active,'B');assert.equal(control.selected.source,'B');assert.equal(control.session.state,exactState);assert.ok(control.decorationsChanged);
const restoreAnchor=uiMethod('restoreAnchor(anchor, kind = this.lastScrolled)','refresh()');
const scrollView=()=>({scrollDOM:{scrollHeight:1000,clientHeight:240,scrollTop:0}}),upper=scrollView(),lower=scrollView();
const alignment={plan:{rows:anchorRows},linked:true,editing:false,proposed:upper,included:lower,offsets:[0,20,100],heights:[20,80,40],lastScrolled:'source'};
restoreAnchor.call(alignment,{key:'t:2',boundary:1,offset:10});assert.equal(upper.scrollDOM.scrollTop,110);assert.equal(lower.scrollDOM.scrollTop,110);
alignment.linked=false;lower.scrollDOM.scrollTop=500;restoreAnchor.call(alignment,{key:'b:1:0',boundary:1,offset:2},'source');assert.equal(upper.scrollDOM.scrollTop,22);assert.equal(lower.scrollDOM.scrollTop,500);
alignment.linked=true;alignment.editing=true;lower.scrollDOM.clientHeight=0;lower.scrollDOM.scrollHeight=0;restoreAnchor.call(alignment,{key:'t:2',boundary:1,offset:10},'source');assert.equal(upper.scrollDOM.scrollTop,110);assert.equal(lower.scrollDOM.scrollTop,500);
const insertedText=Array.from({length:3000},(_,i)=>'item_'+i+': x').join('\n');
const bigProjection=new ProposedSession(pair(insertedText,'')),bigPlan=display(bigProjection);assert.ok(bigPlan.rows.length<MAX_DISPLAY_ROWS);assert.equal(realText(bigPlan,'source'),insertedText);assert.ok(bigPlan.bytes<MAX_DISPLAY_BYTES);
assert.throws(()=>pairedRows('', 'x'.repeat(MAX_BYTES+1), ''),/exceeds/);
const invalidBlock={key:'invalid',parts:[{from:0,to:0,insert:'wrong'}]};assert.throws(()=>pairedRows('same','same','same',[invalidBlock],[]),/ownership/);
selectBlock.call(control,'stale missing block');assert.equal(control.active,'B');assert.equal(control.session.state,exactState);
// A second leading FEFF is literal file content after the transport BOM is decoded.
const literalBom=new ProposedSession(pair('\ufeff\ufeffvalue: new\n','\ufeff\ufeffvalue: old\n'));
const literalBefore=serialize(literalBom.state),literalPlan=display(literalBom);assert.ok(literalBom.targetText.startsWith('\ufeff'));assert.equal(realText(literalPlan,'source'),literalBom.proposedText);assert.equal(realText(literalPlan,'result'),literalBom.state.doc.toString());assert.equal(serialize(literalBom.state),literalBefore);assert.ok(literalBefore.startsWith('\ufeff\ufeff'));
// Shared native-splice certificates stabilize line identity without touching R.
const rawSplice=(a,from,to,start,end,b)=>({from,to,start,end,insert:b.slice(start,end),chunk:0});
const normalizeCase=(a,b,native)=>{const copy=JSON.stringify(native),normalized=normalizeLineSplices(a,b,native);assert.equal(JSON.stringify(native),copy);assert.equal([...normalized].reverse().reduce((text,c)=>text.slice(0,c.from)+c.insert+text.slice(c.to),a),b);assert.deepEqual(normalizeLineSplices(a,b,normalized),normalized);return normalized;};
const deleteA='before\nremove: yes\nafter\n',deleteB='before\nafter\n',deleteStart=deleteA.indexOf('\nremove');
const normalizedDelete=normalizeCase(deleteA,deleteB,[rawSplice(deleteA,deleteStart,deleteA.indexOf('\nafter'),deleteStart,deleteStart,deleteB)]);assert.equal(normalizedDelete[0].from,deleteA.indexOf('remove:'));assert.equal(deleteA.slice(normalizedDelete[0].from,normalizedDelete[0].to),'remove: yes\n');
const normalizedInsert=normalizeCase(deleteB,deleteA,[rawSplice(deleteB,deleteStart,deleteStart,deleteStart,deleteA.indexOf('\nafter'),deleteA)]);assert.equal(normalizedInsert[0].insert,'remove: yes\n');
for(const [a,b]of [['a\nlast','a'],['a','a\nlast'],['only',''],['','only'],['\n\nx\n','\nx\n'],['\nx\n','\n\nx\n'],['a😀b\n','a😃b\n']]){const normalized=changes(a,b);assert.equal([...normalized].reverse().reduce((text,c)=>text.slice(0,c.from)+c.insert+text.slice(c.to),a),b);if((a==='a\nlast'&&b==='a')||(a==='a'&&b==='a\nlast'))assert.equal(normalized[0].from,1);}
assert.throws(()=>normalizeLineSplices('x','y',[{from:0,to:1,start:0,end:1,insert:'wrong',chunk:0}]),/Uncertifiable/);
const suffixTarget='heading: Off\na_unique_key: xx\nb_unique_key: dog\nremove_key: g\nc_unique_key:  log\nd_unique_key: dog\nfinish: retained\n';
for(const direction of ['ha-to-git','git-to-ha'])for(const order of [[0,1],[1,0]]){
 const s=new ProposedSession(pair(suffixTarget.replace('Off','On').replace('remove_key: g\n',''),suffixTarget,'suffix',direction),direction),original=s.proposedBlocks;
 for(const index of order)apply(s,s.moveBlock('source',original[index].key,s.token()));assert.equal(serialize(s.state),s.sourceRaw);assert.equal(s.proposed.length,0);assert.ok(s.includedBlocks.every(block=>!block.blocked));const plan=display(s),marked=plan.rows.filter(row=>row.boundary>=2&&['removed','added'].includes(row.result.status));assert.equal(marked.length,1);assert.equal(marked[0].result.text,'remove_key: g');
 const deletion=s.includedBlocks.find(block=>block.parts.some(part=>s.targetText.slice(part.from,part.to).includes('remove_key:')));const before=serialize(s.state);apply(s,s.moveBlock('result',deletion.key,s.token()));assert.ok(serialize(s.state).includes('heading: On'));undo(target(s));assert.equal(serialize(s.state),before);redo(target(s));assert.notEqual(serialize(s.state),before);
}
// Pytest supplies the current universal fixture to avoid duplicating its layout.
const fixtureInput=process.argv.includes('--universal-fixture')?readFileSync(0,'utf8').trim():'';
if(fixtureInput){
 const fixture=JSON.parse(fixtureInput),permutations=items=>items.length?items.flatMap((item,index)=>permutations([...items.slice(0,index),...items.slice(index+1)]).map(rest=>[item,...rest])):[[]];
 const compose=(text,blocks)=>blocks.flatMap(block=>block.parts).sort((a,b)=>b.from-a.from).reduce((out,part)=>out.slice(0,part.from)+part.insert+out.slice(part.to),text);
 let orders=0;for(const direction of ['ha-to-git','git-to-ha'])for(const order of permutations([0,1,2,3])){
  const s=new ProposedSession(fixture,direction),canonical=s.proposedBlocks,accepted=[];assert.equal(canonical.length,4);
  const verify=()=>{assert.equal(s.state.doc.toString(),compose(s.targetText,accepted.map(index=>canonical[index])));assert.equal(s.proposedBlocks.length,4-accepted.length);assert.equal(s.includedBlocks.length,accepted.length);assert.ok([...s.proposedBlocks,...s.includedBlocks].every(block=>!block.blocked));const rows=display(s);for(const text of ['context_12: unchanged','context_20: unchanged','context_21: unchanged'])for(const kind of ['source','result'])assert.deepEqual(rows.rows.filter(row=>row[kind].text===text).map(row=>row[kind].status),['neutral']);};
  for(const index of order){apply(s,s.moveBlock('source',canonical[index].key,s.token()));accepted.push(index);verify();}assert.equal(serialize(s.state),s.sourceRaw);
  for(const index of order){const original=canonical[index],inverse=s.includedBlocks.find(block=>block.parts.length===original.parts.length&&block.parts.every((part,i)=>part.from===original.parts[i].from&&part.to===original.parts[i].to&&part.insert===original.parts[i].insert));assert.ok(inverse);apply(s,s.moveBlock('result',inverse.key,s.token()));accepted.splice(accepted.indexOf(index),1);verify();}assert.equal(serialize(s.state),s.target);orders++;
 }assert.equal(orders,48);
}

// Geometry invalidation is limited to shared height changes, not transfer refresh.
const resetGeometry=uiMethod('resetProjectionGeometry()','rebuildOffsets()');
const nativeViews={source:{setState(state){this.state=state;}},result:{setState(state){this.state=state;}}};
for(const view of Object.values(nativeViews)){view.scrollDOM={scrollTop:93};view.contentDOM={style:{}};}
const geometry={wrapLines:true,presentations:Object.fromEntries(Object.entries(nativeViews).map(([kind,view])=>[kind,{view}])),expectedScroll:{},projectionState:kind=>({kind})};
resetGeometry.call(geometry);
assert.equal(geometry.presentations.source.view,nativeViews.source);assert.equal(geometry.presentations.result.view,nativeViews.result);
assert.deepEqual(geometry.expectedScroll,{source:93,result:93});assert.equal(nativeViews.source.state.kind,'source');assert.equal(nativeViews.result.state.kind,'result');
// A stale RAF callback cannot clear the handle owned by a newer generation.
const queueMeasure=uiMethod('queueMeasure()','selectBlock(key)'),priorRAF=globalThis.requestAnimationFrame;
try{
 const callbacks=[];globalThis.requestAnimationFrame=callback=>(callbacks.push(callback),callbacks.length);
 const owner={viewGeneration:1,measureFrame:0,measurePass:3,proposed:{},included:{},editing:false};
 queueMeasure.call(owner);assert.equal(owner.measureFrame,1);
 owner.viewGeneration=2;owner.measureFrame=0;queueMeasure.call(owner);assert.equal(owner.measureFrame,2);
 callbacks[0]();assert.equal(owner.measureFrame,2);callbacks[1]();assert.equal(owner.measureFrame,0);
}finally{globalThis.requestAnimationFrame=priorRAF;}

// Full source intent, atomic bulk and native context-history recovery.
for(const direction of ['ha-to-git','git-to-ha']){
 const s=new ProposedSession(pair(S,T,'result-base',direction),direction);
 const full=()=>pairedRows(s.targetText,decodeText(s.sourceRaw).text,s.state.doc.toString(),s.sourceBlocks,s.includedBlocks);
 const initialSource=realText(full(),'source');apply(s,s.moveBlock('source',s.sourceBlocks[0].key,s.token()));
 assert.equal(realText(full(),'source'),initialSource);assert.ok(s.sourceParts.some(p=>p.included));
 apply(s,{changes:{from:s.state.doc.length,insert:'tail: manual\n'},userEvent:'input.type'});
 const preBulk=serialize(s.state),bulkDepth=undoDepth(s.state);apply(s,s.includeAll());
 assert.ok(serialize(s.state).includes('tail: manual'));assert.equal(s.proposed.length,0);assert.equal(undoDepth(s.state),bulkDepth+1);
 undo(target(s));assert.equal(serialize(s.state),preBulk);redo(target(s));const whole=serialize(s.state),depth=undoDepth(s.state);
 apply(s,s.clean(s.resetToken()));assert.equal(serialize(s.state),T);assert.equal(undoDepth(s.state),depth+1);
 undo(target(s));assert.equal(serialize(s.state),whole);redo(target(s));assert.equal(serialize(s.state),T);
 const revision=s.revision;apply(s,s.clean(s.resetToken()));assert.equal(s.revision,revision);
 const overlap=new ProposedSession(pair(S,T,'blocked',direction),direction);apply(overlap,{changes:{from:7,to:9,insert:'MANUAL'},userEvent:'input.type'});
 const before=serialize(overlap.state),beforeDepth=undoDepth(overlap.state);assert.throws(()=>overlap.includeAll(),/Overlapping/);assert.equal(serialize(overlap.state),before);assert.equal(undoDepth(overlap.state),beforeDepth);
 for(const sourceOnly of [false,true]){
  const c=new ProposedSession(pair(S,T,'old',direction),direction);apply(c,c.moveBlock('source',c.sourceBlocks[0].key,c.token()));const draft=serialize(c.state);
  c.reload(pair(sourceOnly?S.replace('light: on','light: NEW'):S,sourceOnly?T:T.replace('light: off','light: TARGET'),'latest',direction));assert.ok(c.conflict);
  apply(c,c.clean(c.resetToken()));assert.equal(c.snapshot.identity,'latest');assert.equal(c.conflict,'');
  undo(target(c));assert.equal(serialize(c.state),draft);assert.equal(c.latestSnapshot.identity,'latest');assert.ok(c.conflict);assert.throws(()=>c.includeAll());
  redo(target(c));assert.equal(c.conflict,'');assert.equal(c.snapshot.identity,'latest');
 }
 for(const overlaps of [false,true]){
  const c=new ProposedSession(pair(S,T,'checkpoint',direction),direction);apply(c,c.moveBlock('source',c.sourceBlocks[0].key,c.token()));const draft=serialize(c.state);apply(c,c.clean(c.resetToken()));
  c.reload(pair(overlaps?S.replace('light: on','light: newer'):S.replace('manual: base','manual: fresh'),T,'source-new',direction));
  undo(target(c));assert.equal(serialize(c.state),draft);assert.equal(c.latestSnapshot.identity,'source-new');assert.equal(!!c.conflict,overlaps);if(!overlaps)assert.equal(c.snapshot.identity,'source-new');
 }
 for(const raw of ['\ufeffa\r\n','a','a\n']){
  const c=new ProposedSession(pair('b\n',raw,'policy',direction),direction);apply(c,c.replacement('invalid: [\n'));const exact=serialize(c.state);c.events=300;apply(c,c.clean(c.resetToken()));assert.equal(serialize(c.state),raw);undo(target(c));assert.equal(serialize(c.state),exact);redo(target(c));assert.equal(serialize(c.state),raw);
 }
}

// Effect-only authority cleanup is native history; newest knowledge never rewinds.
const effectOnly=new ProposedSession(pair('x: 1\n','x: 0\n','effect-old'));
effectOnly.latestSnapshot=pair('x: 2\n','x: 0\n','effect-new');effectOnly.conflict='Fresh source conflict';effectOnly.syncContext();
const effectRevision=effectOnly.revision;apply(effectOnly,effectOnly.clean(effectOnly.resetToken()));assert.equal(effectOnly.revision,effectRevision+1);assert.equal(undoDepth(effectOnly.state),1);
undo(target(effectOnly));assert.equal(effectOnly.latestSnapshot.identity,'effect-new');assert.equal(effectOnly.snapshot.identity,'effect-new');assert.equal(serialize(effectOnly.state),'x: 0\n');
// A real newer target cannot be forgotten even when recovered draft bytes match it.
const historical=new ProposedSession(pair('x: 1\n','x: 0\n','historic'));
apply(historical,historical.moveBlock('source',historical.sourceBlocks[0].key,historical.token()));
historical.latestSnapshot=pair('x: 2\n','x: 1\n','new-target');apply(historical,historical.clean(historical.resetToken()));
undo(target(historical));assert.equal(serialize(historical.state),'x: 1\n');assert.ok(historical.conflict);assert.equal(historical.target,'x: 0\n');assert.equal(historical.latestSnapshot.identity,'new-target');
// Installed pinned CM6 bounds native event branches; context effects share it.
const boundedHistory=new ProposedSession(pair('x: 1\n','x: 0\n','history-0'));
for(let i=1;i<=360;i++){boundedHistory.latestSnapshot=pair('x: '+i+'\n','x: 0\n','history-'+i);apply(boundedHistory,boundedHistory.clean(boundedHistory.resetToken()));}
assert.ok(undoDepth(boundedHistory.state)<=321);const newest=boundedHistory.latestSnapshot.identity;undo(target(boundedHistory));assert.equal(boundedHistory.latestSnapshot.identity,newest);
// Actual confirmation methods keep destructive direction switching distinct.
const openReset=uiMethod('openReset()','cancelConfirmation()'),cancelConfirmation=uiMethod('cancelConfirmation()','confirmReset()');
for(const direction of ['ha-to-git','git-to-ha'])for(const conflict of [false,true]){
 const c=ui();c.direction=direction;c.session=new ProposedSession(pair(S,T,'direction',direction),direction);c.snapshot=c.session.snapshot;
 c.openReset=()=>openReset.call(c);c.dispatch=spec=>{const before=c.session.revision;apply(c.session,spec);return c.session.revision!==before;};
 apply(c.session,{changes:{from:0,insert:'manual: KEEP\n'},userEvent:'input.type'});
 if(conflict){c.session.conflict='External overlap';c.session.syncContext();}
 const other=direction==='ha-to-git'?'git-to-ha':'ha-to-git',session=c.session,state=c.session.state,exact=serialize(state),depth=undoDepth(state);
 const choose=()=>changeDirection.call(c,{detail:{value:other},target:{value:other}});
 choose();assert.equal(c.pendingDirection,other);assert.equal(c.resetChoice.nextDirection,other);
 cancelConfirmation.call(c);assert.equal(c.direction,direction);assert.equal(c.session,session);assert.equal(c.session.state,state);assert.equal(undoDepth(c.session.state),depth);assert.equal(c.pendingDirection,null);
 choose();apply(c.session,{changes:{from:0,insert:'newer: edit\n'},userEvent:'input.type'});const newer=serialize(c.session.state);confirmReset.call(c);assert.equal(c.direction,direction);assert.equal(serialize(c.session.state),newer);assert.match(c.message,/changed/);
 choose();confirmReset.call(c);assert.equal(c.direction,other);assert.notEqual(c.session,session);assert.equal(undoDepth(c.session.state),0);assert.match(c.message,/discarded/);assert.doesNotMatch(c.message,/Undo/);
 const direct=ui();direct.openReset=()=>openReset.call(direct);direct.dispatch=spec=>apply(direct.session,spec);apply(direct.session,{changes:{from:0,insert:'manual: recover\n'},userEvent:'input.type'});const whole=serialize(direct.session.state);direct.openReset();assert.equal(direct.resetChoice.nextDirection,null);confirmReset.call(direct);undo(target(direct.session));assert.equal(serialize(direct.session.state),whole);
}
assert.match(sourceUI,/Change Direction\?/);assert.match(sourceUI,/Discard draft and switch/);

// No-op Clean must not advertise Undo or consume earlier native history.
const alreadyClean=ui();alreadyClean.openReset=()=>openReset.call(alreadyClean);alreadyClean.dispatch=spec=>{const revision=alreadyClean.session.revision;apply(alreadyClean.session,spec);return revision!==alreadyClean.session.revision;};
apply(alreadyClean.session,alreadyClean.session.replacement(S));apply(alreadyClean.session,alreadyClean.session.replacement(T));
const cleanState=alreadyClean.session.state,cleanDepth=undoDepth(cleanState),cleanRevision=alreadyClean.session.revision;
alreadyClean.openReset();confirmReset.call(alreadyClean);assert.equal(alreadyClean.message,'Draft already clean.');assert.equal(alreadyClean.session.state.doc,cleanState.doc);assert.equal(undoDepth(alreadyClean.session.state),cleanDepth);assert.equal(alreadyClean.session.revision,cleanRevision);
// Native edit adapter maps only certified positions, never presentation bytes.
const {editCompartment,editExtensions,editLineNumber,mapEditOffset,editPosition,editAnchor,setEditScrollHandler,editLineTop}=await import('../src/cm6-edit.js');
const {getOriginalDoc}=await import('@codemirror/merge');
const {Transaction}=await import('@codemirror/state');
for(const [T,R]of [['a\nb\nc\n','a\nadded\nb\nc\n'],['a\nremoved\nb\n','a\nb\n'],['a\nold\nz','a\nnew\nz'],['',''],['last','last\nadded'],['a\n\nx\n','a\nx\n']]){
 const s=new ProposedSession(pair(R,T));apply(s,s.replacement(R));const plan=pairedRows(s.targetText,decodeText(s.sourceRaw).text,s.state.doc.toString(),s.sourceBlocks,s.includedBlocks);
 for(const row of plan.rows){const anchor={key:row.key,boundary:row.boundary,offset:8},position=editPosition(plan,anchor,T,R);assert.ok(position>=0&&position<=R.length);const back=editAnchor(plan,position,T,R);assert.ok(plan.rows.some(row=>row.key===back.key));}
 const edits=changes(T,R);for(let pos=0;pos<=T.length;pos++)assert.ok(mapEditOffset(pos,edits)>=0&&mapEditOffset(pos,edits)<=R.length);
}
const native=new ProposedSession(pair('a\nnew\nz\n','a\nold\nz\n'),undefined,[editCompartment.of([])]),exactNative=serialize(native.state),nativeDepth=undoDepth(native.state),nativeRevision=native.revision;
apply(native,{effects:editCompartment.reconfigure(editExtensions(native.targetText)),annotations:Transaction.addToHistory.of(false)});assert.equal(getOriginalDoc(native.state).toString(),native.targetText);assert.equal(serialize(native.state),exactNative);assert.equal(undoDepth(native.state),nativeDepth);assert.equal(native.revision,nativeRevision);
assert.equal(editLineNumber(99,native.state),'99');assert.equal(editLineNumber(2,native.state),'2');
apply(native,{changes:{from:2,insert:'inserted\n'},userEvent:'input.type'});assert.equal(editLineNumber(2,native.state),'');assert.equal(editLineNumber(3,native.state),'2');
const configured=serialize(native.state),configuredDepth=undoDepth(native.state),configuredRevision=native.revision;
apply(native,{effects:editCompartment.reconfigure(editExtensions('a\nLATEST\nz\n')),annotations:Transaction.addToHistory.of(false)});assert.equal(getOriginalDoc(native.state).toString(),'a\nLATEST\nz\n');assert.equal(serialize(native.state),configured);assert.equal(undoDepth(native.state),configuredDepth);assert.equal(native.revision,configuredRevision);
// Actual component paint configuration follows historical target context.
const configureEdit=uiMethod('configureEdit()','restoreEditing(anchor, kind, followersOnly = false)');
const historicalEdit=new ProposedSession(pair('x: SOURCE\n','x: target\n','edit-old'),undefined,[editCompartment.of([])]),editOwner={session:historicalEdit,editDiff:editCompartment};
configureEdit.call(editOwner);apply(historicalEdit,historicalEdit.moveBlock('source',historicalEdit.sourceBlocks[0].key,historicalEdit.token()));const editDraft=serialize(historicalEdit.state);
historicalEdit.reload(pair('x: SOURCE\n','x: NEW TARGET\n','edit-new'));assert.ok(historicalEdit.conflict);
apply(historicalEdit,historicalEdit.clean(historicalEdit.resetToken()));configureEdit.call(editOwner);assert.equal(getOriginalDoc(historicalEdit.state).toString(),historicalEdit.targetText);
undo(target(historicalEdit));configureEdit.call(editOwner);assert.equal(serialize(historicalEdit.state),editDraft);assert.ok(historicalEdit.conflict);assert.equal(getOriginalDoc(historicalEdit.state).toString(),'x: target\n');
redo(target(historicalEdit));configureEdit.call(editOwner);assert.equal(getOriginalDoc(historicalEdit.state).toString(),'x: NEW TARGET\n');const paintRevision=historicalEdit.revision,paintDepth=undoDepth(historicalEdit.state);configureEdit.call(editOwner);assert.equal(historicalEdit.revision,paintRevision);assert.equal(undoDepth(historicalEdit.state),paintDepth);
// Native deletion folding retains every original byte at the admitted limit.
const largeOriginal=Array.from({length:4095},(_,index)=>`old_${index}: x`).join('\n')+'\n';
const folded=EditorState.create({doc:'',extensions:editExtensions(largeOriginal)});assert.equal(getOriginalDoc(folded).toString(),largeOriginal);assert.equal(folded.doc.toString(),'');assert.equal(undoDepth(folded),0);
// Admitted dense imprecision is a comparison refusal, never a draft/view split.
let denseSeed=91;const denseRandom=n=>(denseSeed=(Math.imul(denseSeed,1664525)+1013904223)>>>0)%n;
const denseTarget=Array.from({length:30000},(_,i)=>i%80===79?'\n':'abcd'[denseRandom(4)]).join('');
const denseResult=Array.from(denseTarget,(char,i)=>char==='\n'?char:i%2===0?'wxyz'[denseRandom(4)]:char).join('');
assert.throws(()=>changes(denseTarget,denseResult),/Imprecise/);
const denseSession=new ProposedSession(pair(denseTarget,denseTarget),undefined,[editCompartment.of(editExtensions(denseTarget))]),densePlan=pairedRows(denseTarget,denseTarget,denseTarget,[],[]);
apply(denseSession,{changes:{from:0,to:denseTarget.length,insert:denseResult},userEvent:'input.paste'});
const denseAnchor=editAnchor(densePlan,1000,denseTarget,denseResult);assert.equal(denseAnchor.approximate,true);assert.ok(editPosition(densePlan,denseAnchor,denseTarget,denseResult)<=denseResult.length);
const captureEdit=uiMethod('captureAnchor(kind = this.lastScrolled)','restoreAnchor(anchor, kind = this.lastScrolled)'),updateEdit=uiMethod('updateEditor(transactions, intent = "change")','emitMutation(intent, beforeState, contextChanged = false)');
let denseViewUpdates=0;const denseView={state:denseSession.state,scrollDOM:{scrollTop:0},elementAtHeight:()=>({from:0}),update(transactions){denseViewUpdates++;this.state=transactions.at(-1).state;}};
const denseOwner={emitMutation(){},session:denseSession,editing:true,editor:denseView,plan:densePlan,captureAnchor(kind){return captureEdit.call(this,kind);}};
for(const spec of [{changes:{from:denseSession.state.doc.length,insert:'next: edit\n'},userEvent:'input.type'},{changes:{from:0,insert:'# comment\n'},userEvent:'input.paste'}]){const tr=denseSession.state.update(spec);denseSession.update(tr);updateEdit.call(denseOwner,[tr]);assert.equal(denseView.state,denseSession.state);}
assert.equal(denseViewUpdates,2);
// Optional capture failures must not interrupt actual native document updates.
denseOwner.captureAnchor=()=>{throw Error('Unavailable viewport');};const denseTr=denseSession.state.update({changes:{from:0,insert:'x'}});denseSession.update(denseTr);updateEdit.call(denseOwner,[denseTr]);assert.equal(denseView.state,denseSession.state);
// A retained native editor renews the ticket after deferred off/on continuations.
const toggleMode=uiMethod('toggleEdit(e)','mountEditor(anchor = this.captureAnchor("source"))');
const mountStart=sourceUI.indexOf('\n  mountEditor('),mountEnd=sourceUI.indexOf('\n  changeDirection(e)');
const compileMount=(EditorView)=>eval('({'+sourceUI.slice(mountStart,mountEnd)+'})').mountEditor;
class StubEditorView{static scrollIntoView(pos){return {pos};}constructor(config){this.state=config.state;this.handlers={};this.scrollDOM={scrollTop:0,addEventListener:(name,f)=>this.handlers[name]=f,removeEventListener:name=>delete this.handlers[name]};}requestMeasure(){}destroy(){this.destroyed=true;}}
const mountMode=compileMount(StubEditorView),priorCancel=globalThis.cancelAnimationFrame;
try{
 globalThis.cancelAnimationFrame=()=>{};let linkedEvents=0;const firstAnchor={key:'t:1',boundary:0,offset:0};
 const owner={editing:true,modeGeneration:1,editDiff:editCompartment,initialScrollHandler:()=>[],session:{state:EditorState.create({doc:'line\n',extensions:editCompartment.of([])}),update(tr){this.state=tr.state;},targetText:'line\n'},plan:{rows:[{key:'t:1',targetLine:1,boundary:0,result:{}}]},captureAnchor:()=>firstAnchor,configureEdit(){},restoreEditing(){},renderRoot:{querySelector:()=>({})},linked:true,lastScrolled:'source',linkScroll(){linkedEvents++;},updateComplete:Promise.resolve(),mountEditor(anchor){mountMode.call(this,anchor);}};
 mountMode.call(owner,firstAnchor);const retained=owner.editor;
 toggleMode.call(owner,{detail:{value:false}});toggleMode.call(owner,{detail:{value:true}});await owner.updateComplete;await Promise.resolve();
 owner.editor.scrollDOM.scrollTop=160;owner.editor.handlers.scroll();assert.equal(owner.editor,retained);assert.equal(owner.lastScrolled,'result');assert.equal(linkedEvents,1);assert.equal(Object.keys(owner.editor.handlers).length,5);
}finally{globalThis.cancelAnimationFrame=priorCancel;}

// Actual toggle anchor geometry retains13px inside a row plus4px padding.
const restoreEditPixels=uiMethod('restoreEditing(anchor, kind, followersOnly = false)','toggleEdit(e)');
const pixelText=Array.from({length:40},(_,i)=>'line_'+i).join('\n'),pixelSession=new ProposedSession(pair(pixelText,pixelText),undefined,[editCompartment.of(editExtensions(pixelText))]);
const pixelPlan=pairedRows(pixelText,pixelText,pixelText,[],[]),pixelDoc=pixelSession.state.doc,pixelOffsets=pixelPlan.rows.map((_,i)=>i*20);
const pixelPair={documentPadding:{top:4},scrollDOM:{scrollTop:277,scrollHeight:1000,clientHeight:240},elementAtHeight:()=>({from:26})};
const pixelEditor={state:pixelSession.state,documentPadding:{top:4},scrollDOM:{scrollTop:0,scrollHeight:1000,clientHeight:240},lineBlockAt:()=>({top:240}),elementAtHeight:()=>({from:pixelDoc.line(14).from})};
const pixelOwner={plan:pixelPlan,session:pixelSession,editing:false,included:pixelPair,proposed:pixelPair,offsets:pixelOffsets,heights:pixelPlan.rows.map(()=>20),linked:false,lastScrolled:'result',expectedScroll:{}};
const preserved=captureEdit.call(pixelOwner,'result');assert.equal(preserved.offset,13);assert.equal(preserved.key,'t:14');pixelOwner.editing=true;pixelOwner.editor=pixelEditor;
restoreEditPixels.call(pixelOwner,preserved,'result');assert.equal(pixelEditor.scrollDOM.scrollTop,257);
const returned=captureEdit.call(pixelOwner,'result');assert.equal(returned.offset,13);assert.equal(returned.key,preserved.key);pixelOwner.editing=false;
restoreAnchor.call(pixelOwner,returned,'result');assert.equal(pixelPair.scrollDOM.scrollTop,277);

// A native deleted-widget composite is anchored against its real Text member.
const edgeT='before\nremoved\nafter\n',edgeR='before\nafter\n',edgeSession=new ProposedSession(pair(edgeR,edgeT),undefined,[editCompartment.of(editExtensions(edgeT))]);apply(edgeSession,edgeSession.replacement(edgeR));
const edgePlan=pairedRows(edgeT,edgeR,edgeR,edgeSession.sourceBlocks,edgeSession.includedBlocks),edgePos=edgeR.indexOf('after');
const edgePair={documentPadding:{top:4},scrollDOM:{scrollTop:37,scrollHeight:1000,clientHeight:240},elementAtHeight:()=>({from:2})};
const edgeView={state:edgeSession.state,documentPadding:{top:4},scrollDOM:{scrollTop:0,scrollHeight:1000,clientHeight:240},elementAtHeight:()=>({from:edgePos}),lineBlockAt:()=>({top:20,type:[{from:0,to:edgePos,top:0,type:0},{from:edgePos,to:edgePos,top:20,type:0},{from:edgePos,to:edgePos,top:20,type:1},{from:edgePos,to:edgeR.length,top:40,type:0}]})};
assert.equal(editLineTop(edgeView,edgePos),40);
const edgeOwner={plan:edgePlan,session:edgeSession,editing:false,included:edgePair,proposed:edgePair,offsets:edgePlan.rows.map((_,i)=>i*20),heights:edgePlan.rows.map(()=>20),linked:false,lastScrolled:'result',expectedScroll:{}};
const removedAnchor=captureEdit.call(edgeOwner,'result');assert.equal(removedAnchor.key,'t:2');assert.equal(removedAnchor.offset,13);edgeOwner.editing=true;edgeOwner.editor=edgeView;
restoreEditPixels.call(edgeOwner,removedAnchor,'result');assert.equal(edgeView.scrollDOM.scrollTop,37);
const signedAnchor=captureEdit.call(edgeOwner,'result');assert.equal(signedAnchor.key,'t:3');assert.equal(signedAnchor.offset,-7);edgeOwner.editing=false;restoreAnchor.call(edgeOwner,signedAnchor,'result');assert.equal(edgePair.scrollDOM.scrollTop,37);
// The one-shot public scroll hook delegates superseding or unrelated targets.
const {EditorView:ScrollView}=await import('@codemirror/view');const {EditorSelection}=await import('@codemirror/state');
const initialStart=sourceUI.indexOf('\n  initialScrollHandler('),initialEnd=sourceUI.indexOf('\n  restoreInitialScroll(');
const compileInitial=EditorView=>eval('({'+sourceUI.slice(initialStart,initialEnd)+'})').initialScrollHandler;
const initialHandler=compileInitial(ScrollView);
const pendingOwner=()=>{let writes=0,live=true;const owner={userIntentEpoch:0};
 const extension=initialHandler.call(owner,0,()=>live,()=>writes++);
 const state=EditorState.create({doc:'line\n'.repeat(100),extensions:extension});
 return {owner,handler:state.facet(ScrollView.scrollHandler)[0],writes:()=>writes,invalidate:()=>live=false};};
for(const reason of ['intent','range','options','generation','detached']){
 const {owner,handler,writes,invalidate}=pendingOwner();
 if(reason==='intent')owner.userIntentEpoch++;
 if(reason==='generation')invalidate();
 if(reason==='detached')owner.isConnected=false;
 const range=EditorSelection.cursor(reason==='range'?450:0),options={y:reason==='options'?'nearest':'start',yMargin:0};
 assert.equal(handler({},range,options),false);assert.equal(writes(),0);
 assert.equal(handler({},EditorSelection.cursor(0),{y:'start',yMargin:0}),false);
}
const ownedPending=pendingOwner();assert.equal(ownedPending.handler({},EditorSelection.cursor(0),{y:'start',yMargin:0}),true);assert.equal(ownedPending.writes(),1);
assert.equal(ownedPending.handler({},EditorSelection.cursor(0),{y:'start',yMargin:0}),false);
// Initial restoration touches only the supplied inner scroller, including row offset/padding.
const restoreInitial=uiMethod('restoreInitialScroll(view, kind, anchor, pos)','projectionState(kind, initialScroll = [])');
const initialInner={scrollDOM:{scrollTop:0,scrollHeight:1000,clientHeight:240},documentPadding:{top:4}};
restoreInitial.call({plan:{rows:[{key:'t:1',boundary:0}]},offsets:[200],expectedScroll:{}},initialInner,'source',{key:'t:1',offset:13});assert.equal(initialInner.scrollDOM.scrollTop,217);
// File inclusion is separate from cached draft ownership and async opening.
const {FileReviewStore,FILES}=await import('../src/cm6-files-model.js');
const fileSnapshot=file=>({...pair(S,T,'file-'+file.id),case:file.case,path:file.path});
const files=new FileReviewStore();assert.deepEqual(files.getSelectedIntentions().selectedIds,[]);files.select('universal',true);assert.equal(files.active,null);assert.equal(files.getSelectedIntentions().blocked[0].status,'unloaded');
let finishRead;const late=files.open('universal',()=>new Promise(resolve=>finishRead=resolve));files.select('universal',false);finishRead(fileSnapshot(FILES[0]));assert.equal(await late,files.active);assert.ok(files.active);assert.deepEqual(files.getSelectedIntentions().selectedIds,[]);files.close();
files.select('universal',true);files.select('representative',true);const aRead=files.open('universal',()=>new Promise(resolve=>finishRead=resolve));const bRecord=await files.open('representative',async file=>fileSnapshot(file));finishRead(fileSnapshot(FILES[0]));assert.equal(await aRead,null);assert.equal(files.active,bRecord);
const cachedSession=new ProposedSession(fileSnapshot(FILES[1]));apply(cachedSession,{changes:{from:0,insert:'manual: newest\n'},userEvent:'input.type'});let removed=0;bRecord.editor={session:cachedSession};bRecord.suspend=()=>({session:cachedSession});bRecord.remove=()=>removed++;
const envelope=files.getSelectedIntentions();assert.equal(envelope.results[0].result,serialize(cachedSession.state));assert.ok(Object.isFrozen(envelope)&&Object.isFrozen(envelope.results)&&Object.isFrozen(envelope.results[0]));
files.select('representative',false);assert.equal(removed,0);assert.equal(files.active,bRecord);assert.equal(files.active.editor.session,cachedSession);files.close();assert.equal(removed,1);assert.equal(files.drafts.get('representative').session,cachedSession);assert.equal(files.getSelectedIntentions().results.length,0);assert.ok(!files.getSelectedIntentions().selectedIds.includes('representative'));
files.select('representative',true);assert.equal(files.active,null);cachedSession.conflict='External overlap';assert.equal(files.getSelectedIntentions().results[0].status,'conflicted');files.close();
const identities=new FileReviewStore();identities.select('universal',true);assert.equal(await identities.open('universal',async()=>fileSnapshot(FILES[1])),null);assert.match(identities.active.error,/identity/);identities.close();assert.throws(()=>identities.select('arbitrary.yaml',true));
// Cached native state detaches every UI callback and rebinds the refusal sink.
const {uiCompartment,wrapCompartment}=await import('../src/cm6-edit.js');
const suspendFile=uiMethod('suspend()','install(session)');
for(const targetRaw of ['\ufeffa: target\r\nkeep: yes\r\n','a: target\nkeep: yes']){
 let oldCalls=0,newCalls=0,oldRefusals=0,newRefusals=0;
 const sourceRaw=targetRaw.replace('target','SOURCE'),session=new ProposedSession(pair(sourceRaw,targetRaw),undefined,[uiCompartment.of([])],()=>oldRefusals++);
 apply(session,{effects:uiCompartment.reconfigure(EditorState.transactionFilter.of(tr=>{if(tr.docChanged)oldCalls++;return tr;})),annotations:Transaction.addToHistory.of(false)});
 apply(session,session.moveBlock('source',session.sourceBlocks[0].key,session.token()));apply(session,{changes:{from:session.state.doc.length,insert:'\nmanual: keep'},userEvent:'input.type'});
 const exact=serialize(session.state),depth=undoDepth(session.state),revision=session.revision,events=session.events;
 const saved=suspendFile.call({session,editing:true,linked:false,captureAnchor:()=>({key:'t:1',boundary:0,offset:7})});assert.equal(saved.session,session);assert.equal(serialize(session.state),exact);assert.equal(undoDepth(session.state),depth);assert.equal(session.revision,revision);assert.equal(session.events,events);
 oldCalls=0;session.refusal.notify=()=>newRefusals++;apply(session,{effects:uiCompartment.reconfigure(EditorState.transactionFilter.of(tr=>{newCalls++;return tr;})),annotations:Transaction.addToHistory.of(false)});
 apply(session,{changes:{from:0,insert:'\ud800'},userEvent:'input.type'});assert.equal(serialize(session.state),exact);assert.equal(oldCalls,0);assert.equal(oldRefusals,0);assert.equal(newRefusals,1);assert.ok(newCalls>0);
 undo(target(session));assert.ok(!serialize(session.state).includes('manual: keep'));undo(target(session));assert.equal(serialize(session.state),targetRaw);
}

// A component removed before its first Lit commit cannot resurrect views/hooks.
const detachedFirst=uiMethod('firstUpdated()','extensions()');let detachedInstalls=0;
detachedFirst.call({isConnected:false,install(){detachedInstalls++;}});assert.equal(detachedInstalls,0);
const detachedUpdated=uiMethod('updated()','fitActions()');let disconnectedObservers=0;
detachedUpdated.call({isConnected:false,actionsObserver:{disconnect(){disconnectedObservers++;}}});assert.equal(disconnectedObservers,1);

// Unchecked inspection keeps its actor; explicit successful Include is selection intent.
const inspectStore=new FileReviewStore(),inspectRecord=await inspectStore.open('universal',async file=>fileSnapshot(file));
const inspectSession=new ProposedSession(fileSnapshot(FILES[0])),inspectActor={session:inspectSession};inspectRecord.editor=inspectActor;
const signal=intent=>({actor:inspectActor,session:inspectSession,revision:inspectSession.revision,intent,path:inspectSession.snapshot.path,identity:inspectSession.snapshot.identity,direction:inspectSession.direction});
assert.equal(inspectStore.selected.size,0);
apply(inspectSession,inspectSession.moveBlock('source',inspectSession.proposedBlocks[0].key,inspectSession.token()));
assert(inspectStore.mutation(inspectRecord,inspectActor,signal('include')));assert(inspectStore.selected.has('universal'));
inspectStore.select('universal',false);assert.equal(inspectStore.active,inspectRecord);
apply(inspectSession,{changes:{from:inspectSession.state.doc.length,insert:'manual: residue\n'},userEvent:'input.type'});
inspectStore.mutation(inspectRecord,inspectActor,signal('change'));assert.equal(inspectStore.selected.size,0);
apply(inspectSession,inspectSession.moveBlock('source',inspectSession.proposedBlocks[0].key,inspectSession.token()));
inspectStore.mutation(inspectRecord,inspectActor,signal('include'));assert(inspectStore.selected.has('universal'));
apply(inspectSession,inspectSession.clean(inspectSession.resetToken()));inspectStore.mutation(inspectRecord,inspectActor,signal('change'));assert.equal(inspectStore.selected.size,0);
inspectStore.close();assert.equal(inspectStore.mutation(inspectRecord,inspectActor,signal('include')),false);
// Actual mutation notification requires changed serialized bytes, never layout/no-op.
const notifyResult=uiMethod('emitMutation(intent, beforeState, contextChanged = false)','dispatch(spec, refresh = true, intent = "change")');
for(const targetRaw of ['\ufeffa: target\r\n'+('keep: same\r\n'.repeat(12)), 'a: target\n'+('keep: same\n'.repeat(12))]) {
 const sourceRaw=targetRaw.replace('target','source'),s=new ProposedSession(pair(sourceRaw,targetRaw)),sent=[],actor={session:s,dispatchEvent:event=>sent.push(event)};
 const before=s.state;notifyResult.call(actor,'include',before);assert.equal(sent.length,0);
 apply(s,s.includeAll(s.token()));notifyResult.call(actor,'include-all',before);assert.equal(sent.length,1);assert.equal(sent[0].detail.session,s);assert.equal(sent[0].detail.revision,s.revision);assert.equal(sent[0].detail.actor,actor);
 const sourceAccepted=s.includedBlocks[0];apply(s,{changes:{from:s.state.doc.length,insert:'manual: residue\n'},userEvent:'input.type'});
 apply(s,s.moveBlock('result',sourceAccepted.key,s.token()));assert(s.dirty);assert(serialize(s.state).includes('manual: residue'));
 apply(s,s.clean(s.resetToken()));assert.equal(serialize(s.state),targetRaw);assert.equal(s.dirty,false);
}

// Creation intent is native history state, distinct from equal empty text.
for (const direction of ['ha-to-git','git-to-ha']) {
 const fresh=(source='',identity='new')=>({...snapshot(direction==='ha-to-git'?source:'',direction==='ha-to-git'?'':source),identity,H_exists:direction==='ha-to-git',G_exists:direction==='git-to-ha'});
 const s=new ProposedSession(fresh(),direction);
 assert.equal(s.targetExists,false);assert.equal(s.resultExists,false);assert.equal(s.dirty,false);
 assert.equal(s.emptyCreationAvailable,true);const revision=s.revision;
 apply(s,s.includeAll());assert.equal(s.resultExists,true);assert.equal(s.dirty,true);assert.equal(s.revision,revision+1);
 undo(target(s));assert.equal(s.resultExists,false);assert.equal(s.dirty,false);
 redo(target(s));assert.equal(s.resultExists,true);
 apply(s,s.clean(s.resetToken()));assert.equal(s.resultExists,false);assert.equal(s.dirty,false);
 undo(target(s));assert.equal(s.resultExists,true);redo(target(s));assert.equal(s.resultExists,false);
 apply(s,{changes:{from:0,insert:'manual: kept\n'},userEvent:'input.type'});assert.equal(s.resultExists,true);
 apply(s,{changes:{from:0,to:s.state.doc.length,insert:''},userEvent:'delete'});assert.equal(s.resultExists,false);
 undo(target(s));assert.equal(s.resultExists,false);assert.equal(serialize(s.state),'');redo(target(s));assert.equal(s.resultExists,false);
 const included=new ProposedSession(fresh('source: accepted\nomitted: true\n'),direction);
 apply(included,included.includeAll());assert.equal(included.resultExists,true);
 apply(included,included.clean(included.resetToken()));assert.equal(included.resultExists,false);
 undo(target(included));assert.equal(included.resultExists,true);
 const draft=serialize(included.state);
 const appeared={...fresh('source: accepted\nomitted: true\n','appeared'),H_exists:true,G_exists:true};
 included.reload(appeared);assert.match(included.conflict,/existence/);assert.equal(serialize(included.state),draft);
 apply(included,included.clean(included.resetToken()));assert.equal(included.targetExists,true);assert.equal(included.resultExists,true);
 apply(included,{changes:{from:0,insert:'text'},userEvent:'input.type'});
 apply(included,{changes:{from:0,to:included.state.doc.length,insert:''},userEvent:'delete'});assert.equal(included.resultExists,true);
}
console.log('New-file existence, zero-byte Include/Clean/history and reload assertions passed');

// The actual UI dispatcher preserves explicit Include provenance for equal-byte effects.
{
 const s=new ProposedSession({...snapshot('',''),H_exists:true,G_exists:false});
 const events=[],prior=globalThis.CustomEvent;
 globalThis.CustomEvent=class {constructor(type,options){this.type=type;this.detail=options.detail;}};
 try {
  const owner={session:s,editor:null,refresh(){},dispatchEvent:e=>events.push(e)};
  owner.emitMutation=uiMethod('emitMutation(intent, beforeState, contextChanged = false)','dispatch(spec, refresh = true, intent = "change")');
  owner.updateEditor=uiMethod('updateEditor(transactions, intent = "change")','emitMutation(intent, beforeState, contextChanged = false)');
  const dispatch=uiMethod('dispatch(spec, refresh = true, intent = "change")','move(kind, key, token)');
  const history=uiMethod('history(command)','configureEdit()');
  assert.equal(dispatch.call(owner,s.includeAll(),true,'include-all'),true);
  assert.equal(events.at(-1).detail.intent,'include-all');assert.equal(captureCandidate.call(owner).result_exists,true);
  history.call(owner,undo);assert.equal(s.resultExists,false);assert.equal(events.at(-1).detail.intent,'change');
  history.call(owner,redo);assert.equal(s.resultExists,true);assert.equal(events.at(-1).detail.intent,'change');
 } finally {globalThis.CustomEvent=prior;}
}

// New destinations inherit source encoding without materializing absent/BOM-only drafts.
for (const direction of ['ha-to-git','git-to-ha']) {
 const fresh=(raw,id='encoding')=>({...snapshot(direction==='ha-to-git'?raw:'',direction==='ha-to-git'?'':raw),identity:id,H_exists:direction==='ha-to-git',G_exists:direction==='git-to-ha'});
 for (const raw of ['\uFEFFtitle: Привет 🌟\r\nnext: true\r\n','title: Привет 🌟\r\nnext: true','\uFEFFtitle: Привет 🌟\n','\uFEFF','']) {
  const s=new ProposedSession(fresh(raw),direction),p=decodeText(raw).policy;
  assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);assert.equal(s.dirty,false);
  assert.deepEqual(captureCandidate.call({session:s}),{path:s.snapshot.path,identity:s.snapshot.identity,revision:0,result_exists:false,result:''});
  apply(s,s.includeAll());assert.equal(serialize(s.state),raw);assert.equal(s.resultExists,true);
  undo(target(s));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  redo(target(s));assert.equal(serialize(s.state),raw);assert.equal(s.resultExists,true);
  apply(s,s.clean(s.resetToken()));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  undo(target(s));assert.equal(serialize(s.state),raw);assert.equal(s.resultExists,true);
  redo(target(s));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  apply(s,{changes:{from:0,insert:'manual: Привет 🌟\n'},userEvent:'input.type'});
  assert.equal(serialize(s.state),(p.bom?'\uFEFF':'')+'manual: Привет 🌟'+p.eol);
  apply(s,{changes:{from:0,to:s.state.doc.length,insert:''},userEvent:'delete'});
  assert.equal(s.resultExists,false);assert.equal(serialize(s.state),'');
  assert.equal(captureCandidate.call({session:s}).result,'');
  apply(s,{changes:{from:0,insert:'next: chosen\n'},userEvent:'input.type'});
  assert.equal(serialize(s.state),(p.bom?'\uFEFF':'')+'next: chosen'+p.eol);
 }
 const original='\uFEFFtitle: Привет 🌟\r\nnext: true\r\n';
 const sourceOnly=new ProposedSession(fresh(original),direction);apply(sourceOnly,sourceOnly.includeAll());
 const depthBefore=undoDepth(sourceOnly.state);sourceOnly.reload(fresh(original.replace('next: true','next: changed'),'source-only'));
 assert.equal(serialize(sourceOnly.state),original);assert.equal(undoDepth(sourceOnly.state),depthBefore);
 apply(sourceOnly,sourceOnly.clean(sourceOnly.resetToken()));assert.equal(serialize(sourceOnly.state),'');assert.equal(sourceOnly.resultExists,false);
 undo(target(sourceOnly));assert.equal(serialize(sourceOnly.state),original);redo(target(sourceOnly));assert.equal(serialize(sourceOnly.state),'');
 apply(sourceOnly,sourceOnly.includeAll());assert.equal(serialize(sourceOnly.state),original.replace('next: true','next: changed'));
 const clean=new ProposedSession(fresh(original),direction);
 clean.reload(fresh('title: fresh\n','new-policy'));apply(clean,clean.includeAll());assert.equal(serialize(clean.state),'title: fresh\n');
 const dirty=new ProposedSession(fresh(original),direction);apply(dirty,{changes:{from:0,insert:'manual: retained\n'},userEvent:'input.type'});
 const retained=serialize(dirty.state);dirty.reload(fresh(original.replaceAll('\r\n','\n'),'new-policy'));
 assert.match(dirty.conflict,/policy/);assert.equal(serialize(dirty.state),retained);
 apply(dirty,dirty.clean(dirty.resetToken()));apply(dirty,dirty.includeAll());assert.equal(serialize(dirty.state),original.replaceAll('\r\n','\n'));
 const bom=new ProposedSession(fresh('\uFEFF'),direction);apply(bom,bom.includeAll());bom.reload(fresh('','bom-disappeared'));assert.match(bom.conflict,/policy/);assert.equal(serialize(bom.state),'\uFEFF');
 const existing=new ProposedSession({...fresh(original),H_exists:true,G_exists:true},direction);apply(existing,existing.includeAll());assert.equal(serialize(existing.state),decodeText(original).text);
}
console.log('New-destination BOM/CRLF, absent capture, manual clear, history and reload policy assertions passed');

// Every serialized-state history event binds encoding, including existence-only Include.
for (const direction of ['ha-to-git','git-to-ha']) {
 const fresh=(raw,id)=>({...snapshot(direction==='ha-to-git'?raw:'',direction==='ha-to-git'?'':raw),identity:id,H_exists:direction==='ha-to-git',G_exists:direction==='git-to-ha'});
 for (const [accepted,refreshed] of [['\uFEFF','new: source\n'],['','\uFEFF'],['\uFEFFa: Привет 🌟\r\n','new: source\n']]) {
  const s=new ProposedSession(fresh(accepted,'accepted'),direction);apply(s,s.includeAll());
  assert.equal(serialize(s.state),accepted);assert.equal(s.resultExists,true);
  undo(target(s));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  s.reload(fresh(refreshed,'refreshed'));assert.equal(s.conflict,'');
  for(let repetition=0;repetition<3;repetition++) {
   redo(target(s));assert.equal(serialize(s.state),accepted);assert.equal(s.resultExists,true);
   undo(target(s));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  }
  redo(target(s));apply(s,s.clean(s.resetToken()));assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
  undo(target(s));assert.equal(serialize(s.state),accepted);assert.equal(s.resultExists,true);
  redo(target(s));apply(s,s.includeAll());assert.equal(serialize(s.state),refreshed);assert.equal(s.resultExists,true);
  apply(s,{changes:{from:0,to:s.state.doc.length,insert:'manual: partial\n'},userEvent:'input.type'});
  const policy=decodeText(refreshed).policy;assert.equal(serialize(s.state),(policy.bom?'\uFEFF':'')+'manual: partial'+policy.eol);
  apply(s,{changes:{from:0,to:s.state.doc.length,insert:''},userEvent:'delete'});assert.equal(serialize(s.state),'');assert.equal(s.resultExists,false);
 }
}
console.log('Existence-only history preserves exact accepted encoding across source Reload');
