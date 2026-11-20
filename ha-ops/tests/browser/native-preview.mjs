/* Real App/API + native Git fixture preflight. Rendered proof uses Shared MCP;
 * this script deliberately imports no browser runtime/profile/CDP client. */
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = mkdtempSync(path.join(os.tmpdir(), 'ha-native-api-'));
const evidence = process.env.HA_OPS_BROWSER_ARTIFACTS_DIR || mkdtempSync(path.join(os.tmpdir(), 'ha-native-evidence-'));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const bounded = (promise, ms = 10000) => Promise.race([promise, new Promise((_, reject) => { const timer=setTimeout(()=>reject(new Error('Fixture operation timed out')), ms); timer.unref(); })]);
const child = spawn('python3', [path.resolve(here, '../../dev_harness.py'), '--root', fixture, '--port', '0', '--print-json'], {stdio:['ignore','pipe','inherit']});
let socket;
let baseUrl;
let failure;
const results = [];
const json = async (route, options) => {
  const response = await fetch(baseUrl + route, {...options, signal:AbortSignal.timeout(10000)});
  return {...await response.json(), httpStatus:response.status};
};
const raw = (route,payload) => json(route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
const state = () => json('api/v1/state');
const envelope = async (command,payload={}) => ({command_id:crypto.randomUUID(),command,generation:(await state()).state.operation_generation,payload});
const command = async (name,payload={}) => raw(name.replaceAll('_','-'),await envelope(name,payload));
try {
  const harness = await bounded(new Promise((resolve,reject)=>{let output=''; child.stdout.on('data',data=>{output+=data;const line=output.split('\n').find(l=>l.startsWith('{'));if(line)resolve(JSON.parse(line));});child.once('exit',code=>reject(new Error(`harness exited ${code}`)));child.once('error',reject);}));
  baseUrl=harness.baseUrl;
  writeFileSync(path.join(evidence,'runtime.json'), JSON.stringify({runnerPid:process.pid,harnessPid:child.pid,harnessRoot:fixture,baseUrl,browser:'Shared Playwright MCP only; not opened by this preflight'},null,2));
  assert(!(await state()).view.native.confirmed,'fresh install must be unconfirmed');
  const prep=await command('native_prepare');assert(prep.ok,prep.message);assert(/^[0-9a-f]{40}$/.test(prep.native_result.source),'full pinned OID');
  const folders=await json('native-folders?path=homeassistant');assert(folders.ok,'real directory listing');
  const confirm=await command('native_confirm_selection',{include:['homeassistant'],exclude:['homeassistant/.storage']});assert(confirm.ok,confirm.message);
  const env=await envelope('native_preview');
  const preview=await raw('native-preview',env);assert(preview.ok,preview.message);
  assert(preview.native_result.patches.some(p=>p.patch.includes('harness_live_only')),'real raw patch');
  assert(!preview.native_result.patches.some(p=>p.path.includes('/.storage/')),'recursive exclusion');
  assert(preview.native_result.metadata.some(m=>Number.isInteger(m.after?.uid)&&/^[0-7]{4}$/.test(m.after.mode)),'numeric metadata');
  assert(!preview.state.last_preview_paths.length&&!preview.state.last_save_preview_paths.length,'native has no legacy approval paths');
  const duplicate=await raw('native-preview',env);assert(duplicate.duplicate&&!duplicate.native_result,'duplicate is diagnostic only');
  results.push('fresh/prepare/folders/confirm/real patch+metadata/exclusion/legacy isolation/duplicate');
  await raw('__dev_harness__/arm',{action:'native_prepare',gate:'running'});
  const heldEnv=await envelope('native_prepare');
  const held=raw('native-prepare',heldEnv);
  for(let i=0;i<100;i++){if((await json('__dev_harness__/diagnostics')).gates?.['native_prepare:running']?.held)break;await new Promise(r=>setTimeout(r,20));}
  const refused=await command('native_preview');assert(!refused.ok&&refused.httpStatus===409,'concurrent HTTP refusal');
  socket=new WebSocket(baseUrl.replace('http:','ws:')+'ws');
  await bounded(new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});}));
  const wsEnvelope=await envelope('native_preview');
  const wsResult=bounded(new Promise(resolve=>socket.addEventListener('message',event=>{const frame=JSON.parse(event.data);if(frame.id==='native-refusal')resolve(frame);})));socket.send(JSON.stringify({id:'native-refusal',...wsEnvelope}));
  assert(!(await wsResult).ok,'concurrent WS refusal');
  await raw('__dev_harness__/release',{action:'native_prepare',gate:'running'});assert((await held).ok,'held real prepare completes');
  assert((await state()).view.native.confirmed,'confirmed configuration retained');
  results.push('real native held command fences HTTP and WebSocket; release completes');
  writeFileSync(path.join(evidence,'result.json'), JSON.stringify({ok:true,results},null,2));
  console.log(JSON.stringify({ok:true,evidence,results}));
} catch(error) {failure=error;console.error(error.stack);}
finally {
  socket?.close();
  if(child.exitCode===null&&child.signalCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGINT');try{await bounded(exited,5000);}catch(error){failure ||= error;}}
  const stopped=child.exitCode!==null||child.signalCode!==null;
  if(stopped)rmSync(fixture,{recursive:true,force:true});
  writeFileSync(path.join(evidence,'cleanup.json'),JSON.stringify({harnessStopped:stopped,fixtureRemoved:stopped,browserOpened:false},null,2));
  if(failure||!stopped)process.exitCode=1;
}
