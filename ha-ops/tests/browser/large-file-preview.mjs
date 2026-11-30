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
  try{
    for(const direction of ['save','apply']){
      await page.getByTestId('native-preview-'+direction).click();
      const row=changes.locator(`[data-file-path="${big}"]`);await row.waitFor();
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
    return {passed:true,width:await page.evaluate(()=>innerWidth),indexUnchanged:true,receipts,detailReads:reads.length,reviews};
  }finally{page.off('request',record);}
}
