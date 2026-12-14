async (page) => {
  const check=(value,message)=>{if(!value)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/#cm6-prototype$/.test(page.url()),'Use only the owned synthetic ingress.');
  const host=page.locator('ha-ops-cm6-prototype');await host.locator('#proposed .cm-editor').waitFor();
  check(await host.locator('vaadin-select').count()===1,'Only Direction selector remains.');
  const initial=await host.evaluate(el=>el.session.state.doc.toString());
  await host.getByRole('button',{name:'To Included',exact:true}).first().click();
  const accepted=await host.evaluate(el=>el.session.state.doc.toString());check(accepted!==initial,'Include changes exact result.');
  await host.getByRole('button',{name:'To Proposed',exact:true}).first().click();check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Inverse restores selected inclusion.');
  await host.getByRole('button',{name:'To Included',exact:true}).first().click();
  const before=await host.evaluate(el=>el.session.state.doc.toString());
  await page.evaluate(async()=>{const r=await fetch('__dev_harness__/cm6-scenario',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:'source-overlap'})});if(!r.ok)throw Error('Owned scenario failed');});
  await host.getByRole('button',{name:'Reload File',exact:true}).click();await host.getByRole('alert').waitFor();check(await host.evaluate(el=>el.session.state.doc.toString())===before,'Overlap preserves exact result.');check(await host.getByRole('button',{name:'Review draft',exact:true}).isDisabled(),'Conflict blocks review.');
  await host.getByRole('button',{name:'Reset Diff',exact:true}).click();let dialog=page.getByRole('alertdialog',{name:'Reset Diff?'});await dialog.getByRole('button',{name:'Cancel',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===before,'Reset Cancel inert.');
  await host.getByRole('button',{name:'Reset Diff',exact:true}).click();dialog=page.getByRole('alertdialog',{name:'Reset Diff?'});await dialog.getByRole('button',{name:'Reset Diff',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString()===el.session.target),'Reset uses latest target.');
  const widths=[];for(const width of [390,1200]){await page.setViewportSize({width,height:900});widths.push(await host.evaluate(el=>{const a=el.shadowRoot.querySelector('#proposed').getBoundingClientRect(),b=el.shadowRoot.querySelector('#included').getBoundingClientRect();return {width:innerWidth,stacked:b.top>=a.bottom,pageStrip:a.left,overflow:document.documentElement.scrollWidth>innerWidth};}));}
  check(widths.every(x=>x.stacked&&!x.overflow&&x.pageStrip>=24),'Stacked phone/desktop layout and page strip.');return {ok:true,widths,physicalMobile:'BLOCKED'};
}
