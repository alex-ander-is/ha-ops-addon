async (page) => {
  const check=(value,message)=>{if(!value)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()),'Open a fresh owned loopback harness');
  const seeded=await page.evaluate(async()=>{const r=await fetch('__dev_harness__/large-file-scenario',{method:'POST'});if(!r.ok)throw Error('Seed failed');return r.json();});
  await page.reload();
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
    await code.click({clickCount:3});
    check((await code.evaluate(el=>(el.getRootNode().getSelection?.()||document.getSelection())?.toString()||'')).trim()===path,'Real pointer selection copies the full path text');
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
        await route.fulfill({status:409,contentType:'application/json',body:JSON.stringify({ok:false,message:'Preview is stale; run a fresh Preview.'})});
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
      check((await row.getByRole('alert').innerText())==='HTTP 409: Preview is stale; run a fresh Preview.','Freshness refusal remains explicit');
      const staleCount=detailReads();await row.getByRole('button',{name:'Retry diff',exact:true}).click();await changes.evaluate(async n=>{await n.detailQueue;});
      check(detailReads()===staleCount+1&&(await row.getByRole('alert').innerText()).includes('HTTP 409'),'Retry does not rebase or bypass the stale ticket');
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
    rowProofs.push({direction,pathSelectable:true,checkboxIndependent:true,keyboardDisclosure:true,http502Retry:true,stale409Preserved:true,collapseAborts:true});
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
      const appearance=await checkbox.evaluate(el=>({background:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderColor}));
      check(appearance.background==='rgb(233, 236, 239)'&&appearance.border==='rgb(206, 212, 218)','Standalone disabled checkbox is visibly gray');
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
    check(reviews.some(row=>row.url.endsWith('/native-review-save')&&row.method==='POST'),'Save Review chooses HTTP before send even on healthy WS');
    check(observerErrors.length===0,'Request observer failed: '+observerErrors.join('; '));
    return {passed:true,width:await page.evaluate(()=>innerWidth),indexUnchanged:true,receipts,rowProofs,detailReads:reads.length,reviews};
  }finally{page.off('request',record);}
}
