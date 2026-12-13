async (page) => {
  // Use only as Shared MCP browser_run_code on an owned synthetic harness page.
  const check = (value, message) => { if (!value) throw Error(message); };
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/#cm6-prototype$/.test(page.url()),
    'Open the owned isolated harness #cm6-prototype URL first.');
  const errors = [];
  const onError = error => errors.push(error.message);
  page.on('pageerror', onError);
  try {
    await page.reload();
    const host = page.locator('ha-ops-cm6-prototype');
    await host.locator('#lower .cm-editor').waitFor();
    const initial = await host.evaluate(el => ({doc:el.lower.state.doc.toString(),target:el.session.target,source:el.source}));
    check(initial.doc === initial.target && initial.source === 'H', 'HA→Git starts from Git target.');
    await host.getByRole('button', {name:'Accept changed block', exact:true}).click();
    check(await host.evaluate(el => el.session.dirty), 'Actual Vaadin acceptance changes R.');
    await host.getByRole('button', {name:'Undo', exact:true}).click();
    check(await host.evaluate(el => !el.session.dirty), 'Native Undo restores exact target.');
    await host.evaluate(el => {const select=[...el.shadowRoot.querySelectorAll('vaadin-select')].find(x=>x.label==='Upper snapshot');select.value='G';});
    check(await host.getByRole('button', {name:'Redo',exact:true}).isEnabled(), 'Source switch preserves native Redo.');
    await host.getByRole('button', {name:'Redo',exact:true}).click();
    const beforeCancel = await host.evaluate(el => el.lower.state.doc.toString());
    await host.getByRole('button', {name:'Use entire snapshot…',exact:true}).click();
    await page.getByRole('button', {name:'Cancel',exact:true}).click();
    check(await host.evaluate(el => el.lower.state.doc.toString()) === beforeCancel, 'Full replacement Cancel is inert.');
    await host.getByRole('button', {name:'Review draft',exact:true}).click();
    await host.getByText('Reviewed draft: changes.', {exact:false}).waitFor();
    check(await host.evaluate(el => el.reviewResult?.review_id?.startsWith('draft-review:')), 'Review has draft-only namespace.');
    const layouts=[];
    for (const width of [360,390,430,1200]) {
      await page.setViewportSize({width,height:900});
      const geometry=await host.evaluate(el => {
        const a=el.shadowRoot.querySelector('#upper').getBoundingClientRect();
        const b=el.shadowRoot.querySelector('#lower').getBoundingClientRect();
        return {upper:{top:a.top,bottom:a.bottom,left:a.left,right:a.right,width:a.width},lower:{top:b.top,width:b.width},scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth};
      });
      check(geometry.lower.top>=geometry.upper.bottom,'Editors remain vertically stacked.');
      check(geometry.upper.left>=20 && geometry.scrollWidth<=geometry.clientWidth,'Page-scroll strip and horizontal containment.');
      layouts.push({width,...geometry});
    }
    check(errors.length===0,'No editor update recursion or duplicate custom-element registration.');
    return {ok:true,layouts,errors,physicalDevices:'BLOCKED: manual Android/iOS matrix required'};
  } finally {page.off('pageerror',onError);}
}
