async (page) => {
  // Run as a browser_run_code fixture against a newly started local harness.
  const check = (condition, message) => {
    if (!condition) throw Error(message);
  };
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()),
    'This test applies a YAML fixture. Open a fresh loopback dev harness first.');
  check(await page.evaluate(async () => {
    const response = await fetch('__dev_harness__/diagnostics', {cache: 'no-store'});
    return response.ok && response.headers.get('content-type')?.includes('application/json');
  }), 'The loopback server must expose the dev harness diagnostics endpoint');
  const requests = [];
  const record = request => {
    if (/\/native-(tree|preview|preview-file|review-apply|apply)(\?|$)/.test(request.url())) {
      requests.push({url: request.url(), from: request.postData()});
    }
  };
  page.on('request', record);
  try {
    await page.reload();
    const save = page.getByTestId('native-preview-save');
    const apply = page.getByTestId('native-preview-apply');
    const warning = page.getByTestId('native-preview-warning');
    const log = page.getByTestId('operation-log');
    const help = page.getByTestId('native-live-write-warning');
    await warning.waitFor();
    check(await save.isDisabled() && await apply.isDisabled(), 'Both Preview buttons require source and scope');
    check(/Refresh Git Source.*Confirm Selection/.test(await warning.innerText()), 'Warning identifies both missing prerequisites');
    check(await page.locator('main').evaluate(element => element.firstElementChild.classList.contains('top-grid')),
      'The operator header and Log precede the Change List');
    check(await help.count() === 0, 'Idle Log does not link to access recovery');

    const structure = page.getByTestId('tracked-structure');
    const node = path => structure.locator(`[data-tree-path="${path}"]`);
    const track = path => structure.locator(`[data-track-path="${path}"] input`);
    await node('homeassistant').waitFor();
    const grid = structure.getByTestId('native-folders');
    check(await grid.evaluate(element => [...element.querySelectorAll('vaadin-grid-column')]
      .map(column => column.header).join(',') === 'Name,Details,Size,Track'),
      'The columns are Name, Details, Size, and Track');
    const icon = path => node(path).locator('[data-tree-icon]');
    check(await icon('homeassistant').getAttribute('data-tree-icon') === 'mdi:folder',
      'The MDI folder icon renders with the name');
    check(requests.filter(row => row.url.includes('/native-tree')).every(row => !row.url.includes('path=')),
      'Opening the structure only reads the root');
    await node('homeassistant').locator('.tree-disclosure').click();
    await node('homeassistant/.storage').waitFor();
    const cloud = 'homeassistant/.cloud';
    const reason = structure.locator(`[data-reason-path="${cloud}"]`);
    check((await node(cloud).innerText()).trim() === '.cloud'
      && (await reason.innerText()).includes('Excluded by policy · Known cloud credentials')
      && await track(cloud).isDisabled(),
      'The protected folder has its basename, a separate reason and a disabled tracking checkbox');
    check(await reason.evaluate(element => {
      const cell = element.closest('vaadin-grid-cell-content');
      return cell?.assignedSlot?.parentElement?.cellIndex === 1;
    }), 'The protection reason renders in the second grid cell');
    check(!requests.some(row => row.url.includes('path=homeassistant%2F.storage')), 'Expansion never reads the grandchild');
    // The explicitly loaded rows grow with the page, not an internal scroller.
    const tableBefore = await grid.evaluate(element => element.shadowRoot.querySelector('#table').scrollTop);
    await grid.hover();
    await page.mouse.wheel(0, 480);
    await page.waitForFunction(() => document.scrollingElement.scrollTop > 0);
    check(await node('homeassistant').evaluate(element => element.querySelector('.tree-disclosure')?.getAttribute('aria-expanded') === 'true'),
      'Page scrolling keeps homeassistant expanded');
    check(await grid.evaluate(element => element.shadowRoot.querySelector('#table').scrollTop) === tableBefore,
      'The Grid does not consume vertical page scrolling');
    await page.evaluate(() => window.scrollTo(0,0));
    await node('homeassistant/.storage').waitFor();
    await node('homeassistant/.storage').locator('.tree-disclosure').click();
    const file = node('homeassistant/.storage/core.config');
    await file.waitFor();
    check(await icon('homeassistant/.storage/core.config').getAttribute('data-tree-icon') === 'mdi:file-outline',
      'Files use the generic MDI outline');
    check(await file.evaluate(element => !element.querySelector('.tree-disclosure')), 'A file has no disclosure toggle');
    check((await file.innerText()).includes('core.config') && !(await file.innerText()).includes('homeassistant/'),
      'A nested row displays only the basename');
    await track('homeassistant').press('Space');
    await track('homeassistant/.storage').press('Space');
    const parentMixed = () => structure.locator('[data-track-path="homeassistant"]').evaluate(element => element.indeterminate);
    check(await parentMixed(), 'A recursively selected parent with an excluded child is mixed');
    const rootRead = page.waitForResponse(response => /\/native-tree\?page=0/.test(response.url()) && response.ok());
    await page.getByTestId('native-refresh-tree').click();
    await rootRead;
    await track('homeassistant').waitFor();
    check(await parentMixed(), 'Refreshing the grid retains the draft');

    await page.getByTestId('native-prepare').click();
    await page.getByTestId('native-confirm').click();
    await page.getByRole('alertdialog', {name: 'Confirm folder configuration'})
      .getByRole('button', {name: 'Confirm Selection', exact: true}).click();
    await warning.waitFor({state: 'hidden'});

    const changes = page.getByTestId('change-list');
    const path = 'homeassistant/configuration.yaml';
    const row = changes.locator(`[data-file-path="${path}"]`);
    await save.click();
    await changes.getByRole('heading', {name: 'HA to Git'}).waitFor();
    await row.waitFor();
    check(!requests.some(request => request.url.includes('/native-preview-file')), 'Collapsed files make no detail requests');
    check(await changes.getByTestId('native-review-apply').count() === 0, 'Save Preview only shows Save actions');

    await apply.click();
    await changes.getByRole('heading', {name: 'Git to HA'}).waitFor();
    const intents = requests.filter(request => request.url.endsWith('/native-preview'))
      .map(request => JSON.parse(request.from).payload.direction);
    check(intents.join(',') === 'save,apply', 'Each action sends its own Preview direction');
    check(await changes.getByTestId('native-review-save').count() === 0, 'Apply Preview only shows Apply actions');
    await row.getByRole('button', {name: 'Expand diff for ' + path, exact: true}).click();
    const patchView = row.locator('pre.raw-file-patch');
    await patchView.waitFor({state:'visible'});
    const patchText = await patchView.innerText();
    check(patchText.includes('diff --git b/' + path + ' a/' + path) && /^@@ /m.test(patchText) && /^[+-][^+-]/m.test(patchText),
      'Expanded file shows its actual Git patch and changed hunk lines');
    const metadata = row.locator('.row-metadata');
    if (await metadata.count()) check(/^(?:UID \d+ → \d+(?: • GID \d+ → \d+)?(?: • Mode [0-7]{4} → [0-7]{4})?|GID \d+ → \d+(?: • Mode [0-7]{4} → [0-7]{4})?|Mode [0-7]{4} → [0-7]{4})$/.test(await metadata.innerText()),
      'Collapsed metadata groups only changed UID, GID and Mode fields in order');
    const detailRequests = requests.filter(request => request.url.includes('/native-preview-file'));
    check(detailRequests.length === 1 && detailRequests[0].url.includes('path=homeassistant%2Fconfiguration.yaml'),
      'Expanding one row loads only that file');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('0 / '), 'Opening the diff does not select the file');
    await row.locator('vaadin-checkbox input').press('Space');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('1 / '), 'File checkbox sets the exact intent');
    await changes.getByTestId('native-review-apply').click();
    check(await help.count() === 0, 'Review does not yet append a live-write entry');
    await changes.getByTestId('native-confirm-apply').click();
    const review = requests.find(request => request.url.endsWith('/native-review-apply'));
    const selected = JSON.parse(review.from).payload.selected;
    check(selected.length === 1 && selected[0] === path, 'Review receives exactly the checked file');
    const confirm = page.getByRole('alertdialog', {name: 'Apply reviewed patch?'});
    await confirm.getByRole('button', {name: 'Cancel', exact: true}).click();
    check(await help.count() === 0, 'Cancelling confirmation does not append an entry');
    const staleDialog = await changes.evaluateHandle(panel =>
      [...panel.shadowRoot.querySelectorAll('vaadin-confirm-dialog')].find(dialog => dialog.header === 'Apply reviewed patch?'));
    const history = page.getByTestId('git-history');
    await history.getByTestId('native-history').click();
    await history.getByRole('heading', {name: 'Reachable Git history'}).waitFor();
    check(await changes.getByTestId('native-confirm-apply').count() === 0,
      'Git History invalidates the stale Apply stage');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('1 / '),
      'Invalidating Review preserves the selection');
    await staleDialog.evaluate(dialog => dialog.dispatchEvent(new Event('confirm', {bubbles:true})));
    await staleDialog.dispose();
    check(!requests.some(request => request.url.endsWith('/native-apply')),
      'A synthetic stale confirmation cannot dispatch Apply');
    await changes.getByTestId('native-review-apply').click();
    await changes.getByTestId('native-confirm-apply').click();
    await confirm.getByRole('button', {name: 'Apply to Home Assistant', exact: true}).click();
    await help.waitFor();
    await log.getByText('Apply validated', {exact: false}).waitFor();
    const orderedLog = await log.innerText();
    check(orderedLog.indexOf('I’m locked out!') < orderedLog.indexOf('Apply validated'),
      'The pre-write warning precedes later validation in the same Log');
    const link = help.getByRole('link', {name: 'I’m locked out!'});
    check(await link.getAttribute('href') === 'https://www.home-assistant.io/docs/locked_out/', 'The journal entry links to access recovery');
    check(/live Home Assistant configuration/.test(await help.innerText()), 'The journal explains why the link is present');
    check(await help.count() === 1, 'The entry survives successful completion exactly once');
    const reopened = page.waitForEvent('websocket', {predicate: socket => socket.url().endsWith('/ws')});
    await page.locator('ha-ops-app').evaluate(app => app.socket.close());
    await reopened;
    await page.waitForFunction(() => document.querySelector('ha-ops-app')?.connection === 'connected');
    check(await help.count() === 1, 'Same-page reconnect preserves one journal entry');
    // Inert production-component UI proof. Transport is replaced only on this owned fixture page.
    const uiProof = async width => {
      await page.setViewportSize({width,height:900});
      const panel=page.getByTestId('change-list');
      await panel.evaluate(async n=>{
        n.config={...n.config,prepared:true,confirmed:true,error:''};n.blocked=false;n.pending=false;n.connection='connected';n.scopeDirty=false;n.dirty=false;await n.updateComplete;
        window.__saveUiSends=[];
        const inertCommand=async(command,body)=>{window.__saveUiSends.push({command,body});return {native_result:{message:'Inert browser proof'}};};
        Object.defineProperty(n,'runCommand',{configurable:true,get:()=>inertCommand,set:()=>{}});
        window.__saveUiSetup=async direction=>{
          n.parentsAck=false;n.saveMessage='';n.applyMessage='';
          const metadata=(kind,mode,next)=>({before:{kind,uid:1,gid:2,mode},after:{kind,uid:1,gid:2,mode:next}});
          const path='homeassistant/folder/long-example.yaml';
          n.result={intent:direction,source:'abc123'.repeat(7),patches:[{path:'homeassistant/folder',entry_kind:'directory',kind:'metadata',metadata:metadata('directory','0755','0750')},{path,kind:'modified',metadata:metadata('file','0644','0640')},{path:'homeassistant/blocked.yaml',kind:'modified',eligible:false,reason:'File unavailable'},{path:'homeassistant/standalone',entry_kind:'directory',kind:'metadata',metadata:metadata('directory','0755','0700')},{path:'homeassistant/deleted.yaml',kind:'deleted'}],policies:[],blocked:[],issues:[]};
          await n.updateComplete;n.openFiles=new Set([path]);n.fileDetails=new Map([[path,{file:{path,patch:'diff --git a/file b/file\n@@ -1 +1 @@\n-old '+ 'old '.repeat(60)+'\n+new '+ 'new '.repeat(60)+'\n',intraline:{status:'unavailable'}}}]]);await n.updateComplete;
        };
        window.__saveUiReview=async (scope=false,exclusions=[],id='ui-review')=>{
          n.saveReview={review_id:id,source:n.result.source,branch:'inert-fixture',subject:n.saveSubject,files:[{path:'homeassistant/deleted.yaml',patch:'-deleted'}],selected_directories:[],parent_changes:[],parent_required:false,scope_changed:scope,exclusions,ambiguous_preserved:['keep & unknown']};await n.updateComplete;
        };
        await window.__saveUiSetup('save');
      });
      const path='homeassistant/folder/long-example.yaml';
      const row=panel.locator(`[data-file-path="${path}"]`), checkbox=row.locator('vaadin-checkbox');
      await checkbox.scrollIntoViewIfNeeded();
      const compactProof=async (control,name)=>{
        await control.scrollIntoViewIfNeeded();
        const geometry=await control.evaluate(el=>{
          const reference=document.createElement('vaadin-checkbox');reference.style.font=getComputedStyle(el).font;document.body.append(reference);
          const native=reference.shadowRoot.querySelector('[part="checkbox"]').getBoundingClientRect().toJSON();reference.remove();
          return {host:el.getBoundingClientRect().toJSON(),part:el.shadowRoot.querySelector('[part="checkbox"]').getBoundingClientRect().toJSON(),input:el.querySelector('input').getBoundingClientRect().toJSON(),native};
        });
        check(Math.abs(geometry.part.width-geometry.native.width)<.5&&Math.abs(geometry.part.height-geometry.native.height)<.5,name+' retains the native Vaadin marker size');
        check(Math.abs(geometry.host.width-geometry.part.width)<.5&&Math.abs(geometry.host.height-geometry.part.height)<.5,name+' host contains the hit area at marker size');
        const before=await control.evaluate(el=>el.checked);
        for(const side of ['left','right','top','bottom']){
          const box=await control.boundingBox();
          const x=side==='left'?box.x-1:side==='right'?box.x+box.width+1:box.x+box.width/2,y=side==='top'?box.y-1:side==='bottom'?box.y+box.height+1:box.y+box.height/2;
          await page.mouse.click(x,y);check(await control.evaluate(el=>el.checked)===before,name+' ignores clicks 1px outside the square');
        }
        const box=await control.boundingBox();
        await page.mouse.click(box.x+box.width/2,box.y+box.height/2);check(await control.evaluate(el=>el.checked)!==before,name+' center click toggles');
        await control.locator('input').press('Shift+Tab');await page.keyboard.press('Tab');
        await control.locator('input').press('Space');check(await control.evaluate(el=>el.checked)===before,name+' keyboard Space toggles');
        check(await control.evaluate(el=>el.hasAttribute('focus-ring')&&getComputedStyle(el.shadowRoot.querySelector('[part="checkbox"]')).outlineStyle==='solid'),name+' retains visible keyboard focus');
        return geometry;
      };
      const geometry=await compactProof(checkbox,'File checkbox');
      await checkbox.click();check(await panel.evaluate((n,p)=>n.selectedFiles.has(p),path),'Center checkbox click selects only the file');
      await checkbox.click();check(!await panel.evaluate((n,p)=>n.selectedFiles.has(p),path),'Second center click clears the same checkbox');
      await checkbox.locator('input').press('Space');check(await panel.evaluate((n,p)=>n.selectedFiles.has(p),path),'Keyboard Space selects file');
      check(await checkbox.evaluate(el=>el.hasAttribute('focus-ring')||el.getRootNode().activeElement===el||el.contains(el.getRootNode().activeElement)),'Keyboard checkbox focus remains visible');
      const folder=panel.locator('[data-file-path="homeassistant/folder"]');
      check(await folder.locator('.file-row-header vaadin-checkbox').count()===0,'Folder heading has no selection checkbox');
      const own=folder.locator('[data-directory-properties] vaadin-checkbox');await own.locator('input').press('Space');
      check(await panel.evaluate((n,p)=>n.selectedFiles.has(p)&&n.selectedFiles.has('homeassistant/folder'),path),'Folder properties selection preserves child selection');
      await own.locator('input').press('Space');check(await panel.evaluate((n,p)=>n.selectedFiles.has(p)&&!n.selectedFiles.has('homeassistant/folder'),path),'Folder properties clear independently');
      const alignment=await folder.evaluate(el=>({name:el.querySelector('.file-path').getBoundingClientRect().left,text:el.querySelector('.directory-properties .row-metadata').getBoundingClientRect().left}));
      check(Math.abs(alignment.name-alignment.text)<1,'Properties explanation aligns to folder basename');
      await folder.getByRole('button',{name:'Collapse folder for homeassistant/folder',exact:true}).click();
      check(await own.isVisible()&&!await row.isVisible(),'Collapse hides descendants and retains own properties');
      await folder.getByRole('button',{name:'Expand folder for homeassistant/folder',exact:true}).click();
      const standalone=panel.locator('[data-directory-properties="homeassistant/standalone"] vaadin-checkbox');
      check(await standalone.isVisible(),'Standalone directory remains selectable');
      await compactProof(standalone,'Standalone directory properties checkbox');
      const disabled=panel.locator('[data-file-path="homeassistant/blocked.yaml"] vaadin-checkbox');
      const appearance=await disabled.evaluate(el=>({host:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderWidth,part:getComputedStyle(el.shadowRoot.querySelector('[part="checkbox"]')).backgroundColor}));
      check(appearance.host==='rgba(0, 0, 0, 0)'&&appearance.border==='0px'&&appearance.part==='rgb(233, 236, 239)','Disabled checkbox has a gray part without a host rectangle');
      const details=await row.locator('.file-details').evaluate(el=>({whiteSpace:getComputedStyle(el).whiteSpace,title:el.title,height:el.getBoundingClientRect().height,lineHeight:parseFloat(getComputedStyle(el).lineHeight)||parseFloat(getComputedStyle(el).fontSize)*1.5}));
      check(details.whiteSpace==='nowrap'&&details.title.includes('Mode 0644 → 0640')&&details.height<=details.lineHeight+1,'Details stays one line and retains complete accessible text');
      const patch=row.locator('.file-detail'), wrap=patch.getByRole('button',{name:'Unwrap Lines',exact:true}), pre=patch.locator('pre');
      const measure=async()=>({surface:await patch.boundingBox(),control:await patch.locator('.patch-heading vaadin-button').boundingBox(),raw:await pre.boundingBox()});
      let boxes=await measure();check(boxes.control.y>=boxes.surface.y&&boxes.control.x+boxes.control.width<=boxes.surface.x+boxes.surface.width+.5&&boxes.raw.y>=boxes.control.y+boxes.control.height,'Wrap control is inside gray surface in reserved space');
      await wrap.click();check(await pre.evaluate(el=>el.scrollWidth>el.clientWidth),'Unwrapped long patch has a usable horizontal scroller');
      boxes=await measure();check(boxes.raw.y>=boxes.control.y+boxes.control.height,'Unwrapped patch never overlaps control');
      await pre.focus();await pre.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('[data-testid="change-list"]').shadowRoot.querySelector('.raw-file-patch').scrollLeft>0);
      await patch.getByRole('button',{name:'Wrap Lines',exact:true}).click();
      const actions=await panel.locator('[data-testid="native-result"] > .actions vaadin-button').allTextContents();check(actions.indexOf('Collapse All')<actions.findIndex(text=>/Wrap All|Unwrap All/.test(text)),'Wrap All follows Collapse All');
      const countAbove=async testid=>{check(await panel.getByTestId('native-selected-count').count()===1,'Exactly one selection count');const count=await panel.getByTestId('native-selected-count').boundingBox(),button=await panel.getByTestId(testid).boundingBox();check(count.y+count.height<=button.y+.5,'Selection count is directly above '+testid);return {count,button};};
      const beforeSave=await countAbove('native-review-save');
      const title=panel.getByRole('textbox',{name:'Git Commit Title',exact:true});check(await title.inputValue()==='Save selected Home Assistant changes','Exact title label and default value');
      const titleBox=await title.boundingBox();check(titleBox.width>=(width===390?200:300),'Commit title has usable width');
      const footerBox=await panel.locator('.save-footer').boundingBox(),labelBox=await panel.locator('.save-footer > label').boundingBox();
      check(Math.abs(beforeSave.count.x-footerBox.x)<1,'Save count aligns to the left edge of the footer');
      check(beforeSave.count.y+beforeSave.count.height<=Math.min(labelBox.y,titleBox.y)+.5,'Save count occupies its own row above the commit title controls');
      check(await panel.locator('.save-footer > label').innerText()==='Git Commit Title','Git Commit Title case is exact');
      await panel.evaluate(async()=>window.__saveUiReview(false));const afterSave=await countAbove('native-confirm-save');
      check(!await panel.getByTestId('native-save-review').getByText('Save the list of tracked folders to Git.',{exact:true}).count(),'No additive zero-removal notice');
      await panel.getByTestId('native-confirm-save').click();await page.getByRole('button',{name:'Cancel',exact:true}).click();
      check((await page.evaluate(()=>window.__saveUiSends)).length===0,'Opening and Cancel send nothing');
      await panel.getByTestId('native-confirm-save').click();await page.getByRole('button',{name:'Save to Git',exact:true}).click();
      check(await page.evaluate(()=>window.__saveUiSends.length===1&&!window.__saveUiSends[0].body.scope_ack),'Ordinary final Save emits scope_ack false');
      await panel.evaluate(async()=>{await window.__saveUiSetup('save');await window.__saveUiReview(true,[],'scope-only');const n=document.querySelector('[data-testid="change-list"]');n.result.patches=[];n.saveReview.files=[];n.selectedFiles=new Set();await n.updateComplete;});
      await countAbove('native-confirm-save');await panel.getByTestId('native-confirm-save').click();
      check(await page.getByText('Save the list of tracked folders to Git.',{exact:true}).isVisible(),'Scope-only no-removal final notice is visible');
      await page.getByRole('button',{name:'Save to Git',exact:true}).click();
      check(await page.evaluate(()=>window.__saveUiSends.length===2&&window.__saveUiSends[1].body.review_id==='scope-only'&&window.__saveUiSends[1].body.scope_ack),'Scope-only final Save emits exact true ack');
      const odd=['homeassistant/odd <tag>.yaml','homeassistant/a & b.yaml','homeassistant/line\nbreak.yaml'];
      await panel.evaluate(async(_n,paths)=>{await window.__saveUiSetup('save');await window.__saveUiReview(true,paths,'exclusions');},odd);
      const review=panel.getByTestId('native-save-review');check(await review.getByText('Stop tracking 3 files in Git',{exact:true}).count()===1,'Only exclusions count as stopped tracking; Deleted file is separate');
      await review.getByText('Show files',{exact:true}).click();check(JSON.stringify(await review.locator('.folder-path').allTextContents())===JSON.stringify(odd),'Show files reveals every exact odd path as text');
      await panel.getByTestId('native-confirm-save').click();const stop=page.getByRole('button',{name:'Stop tracking and save to Git',exact:true});check(await stop.isVisible(),'Final action communicates stopping tracking and Save');const stopBox=await stop.boundingBox();check(stopBox.x>=0&&stopBox.x+stopBox.width<=width,'Final scope action stays inside viewport');
      await panel.evaluate(n=>{const dialog=[...n.shadowRoot.querySelectorAll('vaadin-confirm-dialog')].find(el=>el.header==='Publish reviewed Save?');n.saveReview={...n.saveReview};dialog.dispatchEvent(new Event('confirm'));});
      check((await page.evaluate(()=>window.__saveUiSends)).length===2,'Replaced same-ID Review refuses stale dialog');
      await panel.evaluate(async n=>{n.saveReview.parent_required=true;await n.updateComplete;n.openSaveConfirmation();});
      check(!await panel.evaluate(n=>Boolean(n.saveConfirmation)),'Required parent properties gate final dialog');
      const parent=panel.getByLabel('Include folder properties needed to restore these files',{exact:true});await parent.check();
      await panel.getByTestId('native-confirm-save').click();await page.getByRole('button',{name:'Cancel',exact:true}).click();
      check((await page.evaluate(()=>window.__saveUiSends)).length===2,'Labeled parent approval/open/cancel never send');
      await panel.getByTestId('native-confirm-save').click();
      await page.locator('ha-ops-app').evaluate(app=>{app.setConnection('reconnecting');app.setConnection('connected');});
      check(!await panel.evaluate(n=>Boolean(n.saveConfirmation)),'Transport boundary clears consent even when reconnect is coalesced');
      check((await page.evaluate(()=>window.__saveUiSends)).length===2,'Reconnect never sends Save');
      await panel.evaluate(async()=>window.__saveUiSetup('apply'));const beforeApply=await countAbove('native-review-apply');
      await panel.evaluate(async n=>{n.applyReview={review_id:'inert-apply',source:'source',patch:'patch',attributes:[],parent_changes:[],backup_status:'fresh'};await n.updateComplete;});const afterApply=await countAbove('native-confirm-apply');
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No page-wide horizontal overflow');
      const trackedCheckbox=await compactProof(structure.locator('vaadin-checkbox[data-track-path]').filter({visible:true}).first(),'Tracked Structure checkbox');
      return {width,checkbox:geometry,trackedCheckbox,alignment,beforeSave,afterSave,beforeApply,afterApply,passed:true};
    };
    const renderedProofs=[];for(const width of [1280,390])renderedProofs.push(await uiProof(width));
    return {passed: true, renderedProofs, treeReads: requests.filter(request => request.url.includes('/native-tree')).length,
      detailReads: detailRequests.length, operationId: await help.getAttribute('data-operation-id')};
  } finally {
    page.off('request', record);
  }
}
