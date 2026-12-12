async (page) => {
  const check=(value,message)=>{if(!value)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()),'Open a fresh owned loopback harness');
  const seeded=await page.evaluate(async()=>{const r=await fetch('__dev_harness__/large-file-scenario',{method:'POST'});if(!r.ok)throw Error('Seed failed');return r.json();});
  await page.reload();
  await page.evaluate(()=>{window.__listCopyWrites=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async path=>window.__listCopyWrites.push(path)}});});
  const structure=page.getByTestId('tracked-structure');
  const home=structure.locator('vaadin-checkbox[data-track-path="homeassistant"]:visible');
  await home.waitFor();
  if(!await home.evaluate(el=>el.checked))await home.locator('input').press('Space');
  if(!await structure.getByTestId('native-confirm').isDisabled()){
    await structure.getByTestId('native-confirm').click();
    const confirm=structure.locator('vaadin-confirm-dialog.folder-selection-dialog');
    await confirm.getByRole('button',{name:'Confirm Selection',exact:true}).click();
  }
  await page.waitForFunction(()=>document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.config.confirmed);
  const after=await page.evaluate(async()=>{const r=await fetch('__dev_harness__/large-file-scenario',{method:'POST'});return r.json();});
  check(seeded.index_sha256===after.index_sha256,'Folder confirmation leaves the ordinary index unchanged');
  const changes=page.getByTestId('change-list');
  const prefix='homeassistant/large_files/';
  const big=prefix+'oversized.yaml',paths=[prefix+'one.yaml',prefix+'two.yaml'];
  const reads=[];const reviews=[];const observerErrors=[];
  const record=request=>{
    try {
      const url=String(request.url()),base=url.split('?')[0];
      if(base.endsWith('/native-preview-file')){
        const query=url.includes('?')?url.slice(url.indexOf('?')+1):'';
        const match=/(?:^|&)path=([^&]*)/.exec(query);
        reads.push(match?decodeURIComponent(match[1].replace(/\+/g,' ')):null);
      }
      if(base.endsWith('/native-review-save')||base.endsWith('/native-review-apply'))reviews.push({url:base,method:request.method()});
    } catch(error) { if(observerErrors.length<10)observerErrors.push(String(error)); }
  };
  page.on('request',record);
  const receipts=[];
  const rowProofs=[];
  const verifyRow = async direction => {
    const path=prefix+'small.yaml';
    const row=changes.locator(`[data-file-path="${path}"]`);
    const checkbox=row.locator('vaadin-checkbox input');
    const code=row.locator('code.file-path');
    const detailReads=()=>reads.filter(value=>value===path).length;
    const before=detailReads();
    await checkbox.press('Space');
    check(await changes.evaluate((n,path)=>n.selectedFiles.has(path)&&!n.openFiles.has(path),path),'Closed checkbox selection does not disclose diff');
    await checkbox.press('Space');
    await code.click();
    check(await code.innerText()==='small.yaml','Only the basename is visible');
    await row.getByRole('button',{name:'Copy full path '+path,exact:true}).press('Enter');
    check(await page.evaluate(path=>window.__listCopyWrites.at(-1)===path,path),'Icon copies exact full canonical path');
    check(await changes.evaluate((n,path)=>!n.openFiles.has(path)&&!n.selectedFiles.has(path),path)&&detailReads()===before,'Selecting path sends no request or selection');
    const expand=()=>row.getByRole('button',{name:'Expand diff for '+path,exact:true});
    const collapse=()=>row.getByRole('button',{name:'Collapse diff for '+path,exact:true});
    await expand().press('Enter');await changes.evaluate(async n=>{await n.detailQueue;});
    check(detailReads()===before+1,'Enter disclosure sends exactly one lazy detail GET');
    check(await collapse().getAttribute('aria-expanded')==='true','Arrow reports expanded state');
    const regionId=await collapse().getAttribute('aria-controls');
    check(await row.locator('[id="'+regionId+'"]').isVisible(),'Arrow controls its visible detail region');
    check(await collapse().evaluate(el=>el.matches(':focus')||el.getRootNode().activeElement===el||Boolean(el.shadowRoot?.activeElement)),'Arrow retains focus after load');
    await collapse().press('Space');
    check(!await changes.evaluate((n,path)=>n.openFiles.has(path),path)&&detailReads()===before+1,'Space collapses once without another read');
    let fault='html',held=null;
    const pattern='**/native-preview-file?**';
    const intercept=async route=>{
      try {
        const raw=String(route.request().url()),match=/(?:[?&])path=([^&]*)/.exec(raw);
        if(!match||decodeURIComponent(match[1].replace(/\+/g,' '))!==path||!fault){await route.continue();return;}
        if(fault==='delay'){held=route;await page.evaluate(()=>{window.__diffRowHeld=true;});return;}
        if(fault==='html'){await route.fulfill({status:502,contentType:'text/html',body:'<html>synthetic upstream error</html>'});return;}
        await route.fulfill({status:409,contentType:'application/json',body:JSON.stringify({ok:false,message:'Unrelated read refusal.'})});
      }catch(error){if(observerErrors.length<10)observerErrors.push(String(error));await route.abort().catch(()=>{});}
    };
    await page.route(pattern,intercept);
    try {
      await expand().click();await changes.evaluate(async n=>{await n.detailQueue;});
      check((await row.getByRole('alert').innerText())==='HTTP 502: The server returned a non-JSON response. Retry this file.','Upstream HTML is a clear HTTP error, not registry parsing');
      check(await row.locator('vaadin-checkbox').evaluate(el=>!el.disabled),'Transport error does not disable inclusion');
      fault=null;await row.getByRole('button',{name:'Retry diff',exact:true}).click();await changes.evaluate(async n=>{await n.detailQueue;});
      check(await changes.evaluate((n,path)=>Boolean(n.fileDetails.get(path)?.file),path),'Explicit retry loads the real bound file');
      await collapse().click();fault='stale';
      await expand().click();await changes.evaluate(async n=>{await n.detailQueue;});
      check((await row.getByRole('alert').innerText())==='HTTP 409: Unrelated read refusal.','Unrelated 409 refusal remains explicit');
      const staleCount=detailReads();await row.getByRole('button',{name:'Retry diff',exact:true}).click();await changes.evaluate(async n=>{await n.detailQueue;});
      check(detailReads()===staleCount+1&&(await row.getByRole('alert').innerText()).includes('HTTP 409'),'Unrelated refusal retains same-ticket Retry');
      await collapse().click();fault='delay';await expand().click();
      await page.waitForFunction(()=>window.__diffRowHeld===true);
      await changes.evaluate((n,path)=>{window.__diffRowController=n.fileDetails.get(path).request.controller;},path);
      const ticket=await changes.evaluate(n=>n.result.ticket);
      await collapse().press('Space');
      check(await page.evaluate(()=>window.__diffRowController.signal.aborted),'Collapse aborts the unresolved detail read');
      await held.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,ticket,intent:direction,file:{path,patch:'obsolete synthetic detail',metadata:{before:null,after:null},parents:[]}})}).catch(()=>{});
      await changes.evaluate(async n=>{await n.detailQueue;});
      check(await changes.evaluate((n,path)=>!n.openFiles.has(path)&&!n.fileDetails.has(path),path),'Aborted late response cannot repopulate the row');
    }finally{await page.unroute(pattern,intercept);await page.evaluate(()=>{delete window.__diffRowHeld;delete window.__diffRowController;});}
    const oldTicket=await changes.evaluate(n=>n.result.ticket);
    await page.evaluate(async()=>{const r=await fetch('__dev_harness__/preview-detail-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'mode=mutate'});if(!r.ok)throw Error('Mutate fixture failed');});
    await expand().click();await changes.evaluate(async n=>await n.detailQueue);
    check((await row.getByRole('alert').innerText())==='HTTP 409: Preview is stale; run a fresh Preview.','Actual ingress refuses changed fixture');
    const staleReads=detailReads();const commands=[];
    const capture=r=>{if(r.url().endsWith('/native-preview'))commands.push(JSON.parse(r.postData()).payload);};page.on('request',capture);
    await row.getByRole('button',{name:'Run fresh Preview',exact:true}).click();
    await page.waitForFunction(old=>{const n=document.querySelector('[data-testid="change-list"]');return n.result?.ticket&&n.result.ticket!==old;},oldTicket);page.off('request',capture);
    check(JSON.stringify(commands)===JSON.stringify([{direction}]),'Fresh Preview sends exactly the original direction');
    check(detailReads()===staleReads,'Fresh Preview does not retry the stale file ticket');
    check(await changes.evaluate(n=>n.selectedFiles.size===0&&!n.saveReview&&!n.applyReview),'Fresh Preview clears selections/reviews');
    const ble='homeassistant/.storage/ble_esl.01M6JZRPN2PBVHD7347NEGCJ2Z.images';
    const bleRow=changes.locator(`[data-file-path="${ble}"]`);
    check(await bleRow.getByText('BLE ESL images',{exact:true}).count()===1,'BLE ESL display label');
    check(await bleRow.locator('code.file-path').innerText()===ble.split('/').at(-1),'BLE basename retains canonical filename');
    await bleRow.getByRole('button',{name:'Copy full path '+ble,exact:true}).click();
    check(await page.evaluate(path=>window.__listCopyWrites.at(-1)===path,ble),'BLE icon copies canonical identity');
    await bleRow.getByRole('button',{name:'Expand diff for '+ble,exact:true}).click();await changes.evaluate(async n=>await n.detailQueue);
    check((await bleRow.locator('pre').innerText()).includes(ble),'BLE raw patch retains canonical path');
    rowProofs.push({direction,pathSelectable:true,checkboxIndependent:true,keyboardDisclosure:true,http502Retry:true,stale409FreshDirectional:true,collapseAborts:true});
  };

  try{
    for(const direction of ['save','apply']){
      await page.getByTestId('native-preview-'+direction).click();
      await page.waitForFunction(direction=>{const n=document.querySelector('ha-ops-app')?.querySelector('[data-testid="change-list"]');return n?.result?.intent===direction&&!n.pending;},direction);
      await verifyRow(direction);
      const row=changes.locator(`[data-file-path="${big}"]`);await row.waitFor();
      check(await row.locator('.file-disclosure').count()===0,'Ineligible row has no interactive disclosure');
      const checkbox=row.locator('vaadin-checkbox');
      check(await checkbox.evaluate(el=>el.disabled&&!el.checked),'Oversized checkbox is disabled/unchecked '+direction);
      check(await row.getByText('File is too large',{exact:true}).count()===1,'Exact oversized reason '+direction);
      const appearance=await checkbox.evaluate(el=>{const part=el.shadowRoot.querySelector('[part="checkbox"]');return {background:getComputedStyle(part).backgroundColor,border:getComputedStyle(part).borderColor,hostBackground:getComputedStyle(el).backgroundColor,hostBorder:getComputedStyle(el).borderWidth};});
      check(appearance.background==='rgb(233, 236, 239)'&&appearance.border==='rgb(206, 212, 218)'&&appearance.hostBackground==='rgba(0, 0, 0, 0)'&&appearance.hostBorder==='0px','Disabled checkbox part is visibly gray without a host rectangle');
      await checkbox.evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));});
      check(await checkbox.evaluate(el=>!el.checked),'Synthetic change cannot select oversized file');
      await changes.getByRole('button',{name:'Select All',exact:true}).click();
      check(!await changes.evaluate((el,path)=>el.selectedFiles.has(path),big),'Select All skips oversized');
      await changes.getByRole('button',{name:'Expand All',exact:true}).click();
      await changes.evaluate(async el=>{await el.detailQueue;});
      check(!reads.includes(big),'Expand All never requests oversized detail');
      check(await changes.evaluate(el=>[...el.fileDetails.values()].reduce((sum,row)=>sum+(row.bytes||0),0)<=64*1024*1024),'Retained client detail cache stays bounded');
      await changes.getByRole('button',{name:'Collapse All',exact:true}).click();
      check(await changes.evaluate(el=>![...el.fileDetails.values()].some(row=>row.file)),'Collapse releases loaded raw detail payloads');
      await changes.getByRole('button',{name:'Select None',exact:true}).click();
      for(const path of paths)await changes.locator(`[data-file-path="${path}"] vaadin-checkbox input`).press('Space');
      await changes.getByTestId(direction==='save'?'native-review-save':'native-review-apply').click();
      await page.waitForFunction(direction=>{const n=document.querySelector('ha-ops-app')?.querySelector('[data-testid="change-list"]');return !n.pending&&(direction==='save'?n.saveReview:n.applyReview);},direction);
      const receipt=await changes.evaluate((n,direction)=>{const review=direction==='save'?n.saveReview:n.applyReview;return {direction,review_id:review.review_id,paths:direction==='save'?review.files.map(file=>file.path):review.paths,raw:direction==='save'?review.files.reduce((sum,file)=>sum+file.patch.length,0):review.patch.length};},direction);
      check(JSON.stringify(receipt.paths.slice().sort())===JSON.stringify(paths.slice().sort()),'Review contains exactly two eligible files');
      check(receipt.raw>8388608&&typeof receipt.review_id==='string','Aggregate raw patch above8MiB reaches explicit Review');
      receipts.push(receipt);
    }
    const registrySeed=await page.evaluate(async()=>{const r=await fetch('__dev_harness__/preview-detail-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'mode=registry'});return r.json();});
    await page.evaluate(()=>{window.__cleanupScrolls=[];const original=Element.prototype.scrollIntoView;window.__cleanupScrollOriginal=original;Element.prototype.scrollIntoView=function(options){if(this.dataset.testid==='deleted-devices-preview-section')window.__cleanupScrolls.push(options);else original.call(this,options);};});
    await page.getByRole('button',{name:'Check deleted devices and entities',exact:true}).click();
    await page.getByTestId('cleanup-check-outcome').getByText('See findings below…',{exact:true}).waitFor();
    await page.waitForFunction(()=>window.__cleanupScrolls.length===1);
    const cleanupTree=page.getByTestId('deleted-devices-preview-section').locator('.deleted-devices-tree');
    const hasConnector=width=>Number(width.replace('px',''))>0;
    const kitchen=cleanupTree.locator('.deleted-device-leaf').filter({hasText:'Kitchen Bluetooth'});
    check(await kitchen.count()===2,'Two Kitchen Bluetooth tombstones are distinct groups');
    for(const address of ['AA:BB:CC:DD:11:22','AA:BB:CC:DD:33:44']){
      const card=kitchen.filter({hasText:'Bluetooth '+address});
      check(await card.count()===1,'Full Bluetooth address distinguishes '+address);
      check((await card.locator('.deleted-device-summary-meta').innerText())==='1 device entry to remove','Device-only tombstone count '+address);
    }
    const mixed=cleanupTree.locator('.deleted-device-group').filter({hasText:'Mixed deleted device'});
    check((await mixed.locator('.deleted-device-summary-meta').innerText())==='1 device entry to remove, 1 entity entry to remove, 1 active entities','Mixed group counts include actual device and entity records');
    check((await mixed.innerText()).includes('sensor.active_canary'),'Active entity context is preserved');
    const mixedBranches=await mixed.evaluate(el=>{
      const groups=[...el.querySelectorAll(':scope > .deleted-device-children > .deleted-entity-group')];
      const leaves=groups.map(group=>[...group.querySelectorAll(':scope > .deleted-entity-list > .deleted-entity-leaf')]);
      return {groups:groups.length,leaves:leaves.map(items=>items.length),terminal:leaves.map(items=>getComputedStyle(items.at(-1),'::after').borderLeftWidth),continuation:getComputedStyle(groups[0],'::after').borderLeftWidth};
    });
    check(mixedBranches.groups===2&&mixedBranches.leaves.join(',')==='1,1','Mixed device has distinct removed and kept child groups');
    check(mixedBranches.terminal.every(width=>width==='0px')&&hasConnector(mixedBranches.continuation),'Last entity connectors stop while group sibling trunk continues');
    const p1s=cleanupTree.locator('.deleted-device-group').filter({hasText:'sensor.p1s_01_temperature'});
    check((await p1s.locator('.deleted-device-summary-meta').innerText())==='2 entity entries to remove','Current P1S group removes entity entries only');
    check((await p1s.innerText()).includes('Current device (kept)'),'P1S is visibly kept');
    check(await p1s.locator('[data-removal-icon="device"]').count()===0,'Current P1S has no device removal marker');
    check(await p1s.locator('[data-removal-icon="entity"]').count()===2,'Both P1S tombstones have removal markers');
    const p1sEnds=await p1s.locator('.deleted-entity-leaf').evaluateAll(items=>items.map(item=>getComputedStyle(item,'::after').borderLeftWidth));
    check(hasConnector(p1sEnds[0])&&p1sEnds[1]==='0px','P1S sibling line stops at the last entity');
    check(await p1s.getByText('Matched by device name',{exact:true}).count()===2,'Both inferred P1S links are explicit');
    const fan=cleanupTree.locator('.deleted-device-group').filter({hasText:'fan.wc_fan_speed'});
    check((await fan.innerText()).includes('Current device (kept)'),'WC Fan is visibly kept');
    check(await fan.getByText('Matched by device name',{exact:true}).count()===1,'WC Fan name link is explicit');
    check(await cleanupTree.locator('[data-removal-icon="device"]').count()===3,'Only actual device tombstones have removal markers');
    check(await cleanupTree.locator('[data-removal-icon="entity"]').count()===5,'Every entity tombstone occurs once');
    const rootIcon=cleanupTree.locator('.deleted-tree-root-icon');
    check(await rootIcon.locator('svg').count()===1,'Tree has one bundled root device icon');
    check(await rootIcon.evaluate(el=>getComputedStyle(el).backgroundColor)==='rgb(0, 0, 0)','Root icon background is black');
    check(await rootIcon.locator('svg path').evaluate(el=>getComputedStyle(el).fill)==='rgb(255, 255, 255)','Root glyph is white');
    const iconsMatchRemovalColors=await cleanupTree.locator('.deleted-tree-icon').evaluateAll(icons=>
      icons.every(icon=>(getComputedStyle(icon.querySelector('path')).fill==='rgb(198, 40, 40)')===icon.hasAttribute('data-removal-icon')));
    check(iconsMatchRemovalColors,'Red glyphs identify only removal records');
    check(await cleanupTree.locator('[role="tree"],[role="treeitem"]').count()===0,'Semantic lists do not claim tree keyboard semantics');
    const appearance=await p1s.evaluate(el=>({border:getComputedStyle(el).borderWidth,radius:getComputedStyle(el).borderRadius,background:getComputedStyle(el).backgroundColor,connector:getComputedStyle(el.parentElement,'::before').borderBottomWidth}));
    check(appearance.border==='0px'&&appearance.radius==='0px'&&appearance.background==='rgba(0, 0, 0, 0)'&&hasConnector(appearance.connector),'Branches show connectors without cards');
    const p1sSummary=p1s.locator('vaadin-details-summary');
    check(hasConnector(await p1sSummary.evaluate(el=>getComputedStyle(el,'::after').borderLeftWidth)),'Open device branch bridges to its child list');
    await p1sSummary.press('Enter');check(!await p1s.evaluate(el=>el.opened),'Enter collapses only current device branch');
    check(await p1sSummary.evaluate(el=>getComputedStyle(el,'::after').borderLeftWidth)==='0px','Closed device branch hides its child connector');
    check(await cleanupTree.locator('.deleted-devices-root').evaluate(el=>el.opened),'Parent remains expanded');
    await p1sSummary.press('Space');check(await p1s.evaluate(el=>el.opened),'Space expands current device branch');
    check(hasConnector(await p1sSummary.evaluate(el=>getComputedStyle(el,'::after').borderLeftWidth)),'Reopened device restores its child connector');
    check((await cleanupTree.locator('.orphan-entities .deleted-device-summary-meta').innerText())==='1 entity entry to remove','Orphan entry count is explicit');
    const proposed=page.locator('ha-ops-proposed-raw-diff');
    const rawControl=proposed.getByText('Proposed removal raw diff',{exact:true});
    check(await rawControl.isVisible(),'Named proposed raw diff is visible before removal');await rawControl.click();
    await proposed.locator('pre').waitFor();const proposedText=await proposed.locator('pre').innerText();
    check(proposedText.includes('data.deleted_devices')&&proposedText.includes('data.deleted_entities')&&proposedText.includes('sensor.removed')&&proposedText.includes('AA:BB:CC:DD:11:22')&&proposedText.includes('AA:BB:CC:DD:33:44')&&proposedText.includes('+[]'),'Pre-Remove exact device and entity array diff');
    check(!proposedText.includes('CANARY'),'Pre-Remove diff excludes all active entries');
    check(await proposed.locator('.diff-del').count()>0&&await proposed.locator('.diff-add').count()>0,'Raw diff colors deleted and added lines');
    check(await proposed.locator('script').count()===0,'Deleted markup stays text');
    const hashesAfter=await page.evaluate(async()=>{const r=await fetch('__dev_harness__/preview-detail-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'mode=observe'});return r.json();});
    check(JSON.stringify(hashesAfter.registry_hashes)===JSON.stringify(registrySeed.registry_hashes),'Check and raw expansion preserve registry bytes');
    await page.evaluate(async()=>{const r=await fetch('__dev_harness__/preview-detail-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'mode=registry-history'});if(!r.ok)throw Error('Historical registry fixture failed');});
    await page.getByRole('button',{name:'Check deleted devices and entities',exact:true}).click();
    await page.getByText('Name from Git history; not an additional removal',{exact:true}).waitFor();
    const historicalTree=page.getByTestId('deleted-devices-preview-section').locator('.deleted-devices-tree');
    const hacs=historicalTree.locator('.deleted-device-group').filter({hasText:'HACS'});
    check(await hacs.count()===1,'Historical HACS name resolves to one deleted device');
    check((await hacs.innerText()).includes('Device ID in raw diff: cabb69d1cd433b4145c3fe6c7003bfde'),'HACS shows its actual deleted device ID');
    check((await hacs.innerText()).includes('switch.hacs_pre_release')&&(await hacs.innerText()).includes('update.hacs_update'),'HACS deleted entities remain grouped');
    check(await hacs.getByText('Matched by config entry and identifier',{exact:true}).count()===2,'HACS links without device IDs are visibly marked as inferred');
    const historicalTreeText=await historicalTree.innerText();
    check(!historicalTreeText.includes('homeassistant/.storage/core.device_registry')&&!/[0-9a-f]{40}/.test(historicalTreeText.replaceAll('cabb69d1cd433b4145c3fe6c7003bfde','')),'Git commit and path never appear as removals');
    const historicalDiff=page.locator('ha-ops-proposed-raw-diff');
    await historicalDiff.getByText('Proposed removal raw diff',{exact:true}).click();
    const historicalPatch=await historicalDiff.locator('pre').innerText();
    check(historicalPatch.includes('"id": "cabb69d1cd433b4145c3fe6c7003bfde"')&&historicalPatch.includes('switch.hacs_pre_release')&&historicalPatch.includes('update.hacs_update'),'HACS tree entries match exact raw diff');
    check(!historicalPatch.includes('"device_id"'),'HACS fixture proves config-entry association without stored device IDs');
    check(!historicalPatch.includes('Seed historical HACS device name'),'Historical source commit is absent from removal diff');
    await page.evaluate(async()=>{await fetch('__dev_harness__/preview-detail-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'mode=empty'});});
    await page.getByRole('button',{name:'Check deleted devices and entities',exact:true}).click();
    await page.getByTestId('cleanup-check-outcome').getByText('No deleted devices or entities found',{exact:true}).waitFor();
    check(await page.locator('ha-ops-proposed-raw-diff').count()===0,'Empty result offers no removal patch');
    await page.waitForTimeout(600);check(await page.evaluate(()=>window.__cleanupScrolls.length)===1,'Empty result never scrolls');
    await page.evaluate(()=>{Element.prototype.scrollIntoView=window.__cleanupScrollOriginal;delete window.__cleanupScrollOriginal;delete window.__cleanupScrolls;});
    check(reviews.some(row=>row.url.endsWith('/native-review-save')&&row.method==='POST'),'Save Review chooses HTTP before send even on healthy WS');
    check(observerErrors.length===0,'Request observer failed: '+observerErrors.join('; '));
    return {passed:true,width:await page.evaluate(()=>innerWidth),indexUnchanged:true,receipts,rowProofs,detailReads:reads.length,reviews};
  }finally{page.off('request',record);}
}
