async (page) => {
  const check=(condition,message)=>{if(!condition)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/#cm6-prototype$/.test(page.url()),'Use only the owned synthetic ingress.');
  const host=page.locator('ha-ops-cm6-prototype');await host.locator('.paired-row').first().waitFor();
  check(await host.evaluate(el=>!el.session.dirty&&!el.session.conflict),'Use a fresh coherent fixture; existing drafts are not test inputs.');
  check(await host.locator('vaadin-select').count()===1,'Only Direction selector remains.');
  const initial=await host.evaluate(el=>el.session.state.doc.toString());
  const mode=async(expected)=>page.waitForFunction(expected=>document.querySelector('ha-ops-cm6-prototype')?.shadowRoot.querySelector('[data-scroll-mode]')?.textContent===expected,expected,{timeout:5000});
  await mode('Linked by shared target rows.');
  await host.getByRole('checkbox',{name:'Linked scrolling',exact:true}).click();await mode('Independent scrolling; Linked scrolling is off.');
  await host.getByRole('checkbox',{name:'Linked scrolling',exact:true}).click();await mode('Linked by shared target rows.');
  check(await host.locator('.cm-content vaadin-button').count()===0,'Transfer controls never generate code rows.');
  const settled=async()=>{
    await page.waitForFunction(()=>{
      const el=document.querySelector('ha-ops-cm6-prototype');if(!el?.proposed||!el.included)return false;
      const metrics=view=>{const box=view.scrollDOM.getBoundingClientRect();return [...view.dom.querySelectorAll('.paired-row')].map(row=>{const r=row.getBoundingClientRect();return {key:row.dataset.rowKey,top:r.top-box.top,height:r.height,bottom:r.bottom-box.top};}).filter(row=>row.bottom>0&&row.top<box.height);};
      const a=metrics(el.proposed),b=metrics(el.included),x=el.proposed.scrollDOM,y=el.included.scrollDOM;
      return x.clientHeight===y.clientHeight&&Math.abs((x.scrollHeight-x.clientHeight)-(y.scrollHeight-y.clientHeight))<1.5&&a.length===b.length&&a.every((row,i)=>row.key===b[i].key&&Math.abs(row.top-b[i].top)<1.5&&Math.abs(row.height-b[i].height)<1.5);
    },undefined,{timeout:5000});
    return host.evaluate(el=>{const box=el.proposed.scrollDOM.getBoundingClientRect();return {pageStrip:el.proposed.scrollDOM.getBoundingClientRect().left,horizontalOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,height:el.proposed.scrollDOM.clientHeight,max:el.proposed.scrollDOM.scrollHeight-el.proposed.scrollDOM.clientHeight,rows:[...el.proposed.dom.querySelectorAll('.paired-row')].map(row=>({key:row.dataset.rowKey,top:row.getBoundingClientRect().top-box.top,height:row.getBoundingClientRect().height})).filter(row=>row.top+row.height>0&&row.top<box.height)};});
  };
  const evidence=[];
  for(const width of [390,1200,390]){
    await page.setViewportSize({width,height:900});evidence.push({width,phase:'resize',...await settled()});
    check(await host.evaluate(el=>[...el.shadowRoot.querySelectorAll('.pane-actions vaadin-button')].every(button=>button.getBoundingClientRect().height>=32&&parseFloat(getComputedStyle(button).fontSize)>=13)),'All pane controls have a usable 32px target and 13px font.');
    for(const kind of ['source','result'])for(const fraction of [0,.3,.7,1]){
      await host.evaluate((el,{kind,fraction})=>{const view=kind==='source'?el.proposed:el.included;view.scrollDOM.scrollTop=(view.scrollDOM.scrollHeight-view.scrollDOM.clientHeight)*fraction;view.scrollDOM.dispatchEvent(new Event('scroll'));},{kind,fraction});
      evidence.push({width,kind,fraction,...await settled()});
    }
  }
  await host.getByRole('checkbox',{name:'Edit result',exact:true}).click();
  await host.locator('#edit .cm-editor').waitFor({state:'visible'});
  await mode('Independent scrolling while editing the result.');
  check(await host.evaluate(el=>el.editor.scrollDOM.clientHeight===el.proposed.scrollDOM.clientHeight),'Edit result has the same usable viewport.');
  await host.getByRole('checkbox',{name:'Edit result',exact:true}).click();await mode('Linked by shared target rows.');await settled();
  await host.locator('[data-pane-header="source"] [data-action="next"]').click();
  await settled();
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-prototype');if(!el?.plan)return false;const row=el.plan.blockRows.source.get(el.selected.source)?.[0],key=el.plan.rows[row]?.key,element=[...el.proposed.dom.querySelectorAll('.paired-row')].find(node=>node.dataset.rowKey===key);if(!element||!element.classList.contains('active-block'))return false;const a=element.getBoundingClientRect(),b=el.proposed.scrollDOM.getBoundingClientRect();return a.bottom>b.top&&a.top<b.bottom;},undefined,{timeout:5000});
  await host.getByRole('button',{name:'To Included',exact:true}).click();const accepted=await host.evaluate(el=>el.session.state.doc.toString());check(accepted!==initial,'Transfer changes only real R.');
  check(await host.getByRole('button',{name:'To Included',exact:true}).isDisabled(),'Old source action is inactive after transfer.');
  await page.keyboard.press('Enter');check(await host.evaluate(el=>el.session.state.doc.toString())===accepted,'Repeated Enter cannot transfer an unselected source block.');
  await settled();await host.getByRole('button',{name:'To Proposed',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Inverse restores exact bytes.');await settled();
  await host.getByRole('button',{name:'Undo',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===accepted,'Native Undo retains transfer semantics.');
  await host.getByRole('button',{name:'Redo',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Native Redo restores exact target result.');
  check(evidence.every(sample=>sample.pageStrip>=24&&!sample.horizontalOverflow),'Left page-scroll strip and horizontal containment remain.');
  // Retain the established real Reload/conflict/Reset/Review route regression.
  const currentIndex=await host.evaluate(el=>el.presentations.source.model.findIndex(block=>block.key===el.selected.source));
  for(let index=0;index<currentIndex;index++)await host.locator('[data-pane-header="source"] [data-action="previous"]').click();
  await settled();
  check(await host.evaluate(el=>el.presentations.source.model.find(block=>block.key===el.selected.source)?.parts[0].from<el.session.targetText.indexOf('context_1')),'Select the light proposal before the source-overlap scenario.');
  await host.getByRole('button',{name:'To Included',exact:true}).click();
  const beforeConflict=await host.evaluate(el=>el.session.state.doc.toString());
  await page.evaluate(async()=>{const response=await fetch('__dev_harness__/cm6-scenario',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:'source-overlap'})});if(!response.ok)throw Error('Owned scenario failed.');});
  await host.getByRole('button',{name:'Reload File',exact:true}).click();await host.getByRole('alert').waitFor();
  check(await host.evaluate(el=>el.session.state.doc.toString())===beforeConflict,'Reload source overlap preserves exact draft.');
  check(await host.getByRole('button',{name:'Review draft',exact:true}).isDisabled(),'Conflict blocks Review.');
  await host.getByRole('button',{name:'Reset Diff',exact:true}).click();let dialog=page.getByRole('alertdialog',{name:'Reset Diff?'});await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString())===beforeConflict,'Reset Cancel is inert.');
  await host.getByRole('button',{name:'Reset Diff',exact:true}).click();dialog=page.getByRole('alertdialog',{name:'Reset Diff?'});await dialog.getByRole('button',{name:'Reset Diff',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString()===el.session.target),'Reset uses newest target pair.');
  await host.getByRole('button',{name:'Review draft',exact:true}).click();await page.waitForFunction(()=>document.querySelector('ha-ops-cm6-prototype')?.reviewResult?.noop===true,undefined,{timeout:5000});
  return {ok:true,evidence,physicalMobile:'BLOCKED'};
}
