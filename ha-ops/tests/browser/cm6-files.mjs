async page=>{
  const check=(ok,message)=>{if(!ok)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/#file-preview$/.test(page.url()),'Use only owned tracked synthetic file preview.');
  const files=page.locator('ha-ops-cm6-files');await files.getByRole('checkbox',{name:'Select universal.yaml',exact:true}).waitFor();
  check(await page.getByRole('button',{name:'Generate Deploy Key',exact:true}).evaluate(node=>!!node.closest('[inert]')),'Unrelated Git Access is inert in fixture preview. Never generate a key.');
  check(await page.locator('[data-testid="reactive-previews"],[data-testid="tracked-structure"],[data-testid="git-history"]').evaluateAll(nodes=>nodes.every(node=>node.inert)),'Unrelated deferred preview/history/structure hosts are inert too.');
  const select=name=>files.getByRole('checkbox',{name:'Select '+name,exact:true});
  const expand=name=>files.getByRole('button',{name:'Expand '+name,exact:true});
  const editor=files.locator('ha-ops-cm6-prototype');
  for(const name of ['universal.yaml','fixture.yaml']){check(!await select(name).isChecked(),'Files start off.');check(await expand(name).isEnabled(),'Unchecked files can be inspected.');}
  await expand('universal.yaml').click();await editor.locator('.paired-row').first().waitFor();
  check(!await select('universal.yaml').isChecked(),'Opening does not include the file.');
  check(await files.getByRole('checkbox',{name:'Wrap Lines',exact:true}).isChecked(),'Wrap defaults on.');
  await editor.getByRole('button',{name:'Include Change',exact:true}).click();
  check(await select('universal.yaml').isChecked(),'Successful explicit Include selects its file.');
  check(await editor.locator('.review-footer,.raw-diff').count()===0&&await editor.getByRole('button',{name:/Review/}).count()===0,'Result is the sole preview; no review action or duplicate diff.');
  await editor.getByRole('checkbox',{name:'Edit Result',exact:true}).check();await editor.locator('#edit .cm-editor').waitFor({state:'visible'});
  await editor.locator('#edit .cm-content').click();await page.keyboard.press('ControlOrMeta+End');await page.keyboard.type('\nmanual_file_note: keep');
  const before=await editor.evaluate(el=>({text:el.session.state.doc.toString(),revision:el.session.revision,events:el.session.events,selection:JSON.stringify(el.session.state.selection.toJSON())}));
  await editor.evaluate(el=>{window._inspectedFile=el;window._inspectedSession=el.session;});
  await select('universal.yaml').uncheck();check(await editor.count()===1&&await editor.evaluate(el=>el===window._inspectedFile&&el.session===window._inspectedSession),'Uncheck retains the same open component/session.');
  check(await files.evaluate(el=>el.getSelectedIntentions().results.length===0&&el.getSelectedIntentions().selectedIds.length===0),'Unchecked dirty result is absent from intentions immediately.');
  await select('universal.yaml').check();check(await editor.count()===1&&await editor.evaluate(el=>el===window._inspectedFile&&el.session===window._inspectedSession),'Check retains the same open component/session.');
  await files.getByRole('button',{name:'Collapse universal.yaml',exact:true}).click();check(await editor.count()===0,'Explicit collapse releases views.');await expand('universal.yaml').click();await editor.locator('#edit .cm-editor').waitFor({state:'visible'});
  check(await editor.evaluate((el,before)=>el.session.state===el.editor.state&&el.session.state.doc.toString()===before.text&&el.session.revision===before.revision&&el.session.events===before.events&&JSON.stringify(el.session.state.selection.toJSON())===before.selection,before),'View-free cache restores exact native session/history metadata.');
  await editor.getByRole('button',{name:'Undo',exact:true}).click();check(!await editor.evaluate(el=>el.session.state.doc.toString().includes('manual_file_note')),'Native Undo after reopening removes the manual edit.');
  await editor.getByRole('button',{name:'Redo',exact:true}).click();check(await editor.evaluate(el=>el.session.state.doc.toString())===before.text,'Redo exact draft.');
  await files.getByRole('checkbox',{name:'Wrap Lines',exact:true}).uncheck();
  await editor.locator('#edit .cm-editor').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-files')?.shadowRoot.querySelector('ha-ops-cm6-prototype');return el?.editor&&el.editor.state===el.session.state&&!el.editor.lineWrapping&&el.editor.scrollDOM.scrollWidth>el.editor.scrollDOM.clientWidth+100;},undefined,{timeout:5000});
  await select('fixture.yaml').check();await expand('fixture.yaml').click();await editor.locator('.paired-row').first().waitFor();
  check(await editor.count()===1&&!await files.getByRole('checkbox',{name:'Wrap Lines',exact:true}).isChecked(),'Switch owns one component and global wrap preference.');
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-files')?.shadowRoot.querySelector('ha-ops-cm6-prototype');return el?.proposed.scrollDOM.scrollWidth>el.proposed.scrollDOM.clientWidth+100;},undefined,{timeout:5000});
  const nowrap=await editor.evaluate(el=>{const revision=el.session.revision,events=el.session.events,text=el.session.state.doc.toString();for(const view of [el.proposed,el.included])view.scrollDOM.scrollLeft=view.scrollDOM.scrollWidth;return {revision,events,text,maxima:[el.proposed,el.included].map(view=>view.scrollDOM.scrollLeft)};});check(nowrap.maxima.every(x=>x>100),'Both paired panes expose long horizontal content.');
  await editor.getByRole('checkbox',{name:'Edit Result',exact:true}).check();await editor.locator('#edit .cm-editor').waitFor({state:'visible'});
  check(await editor.evaluate(el=>el.editor.state===el.session.state&&!el.editor.lineWrapping),'Native real text obeys nowrap, including short targets.');
  await files.getByRole('checkbox',{name:'Wrap Lines',exact:true}).check();
  check(await editor.evaluate((el,old)=>el.session.state.doc.toString()===old.text&&el.session.revision===old.revision&&el.session.events===old.events,nowrap),'Wrapping does not mutate document/events/authority.');
  await editor.getByRole('checkbox',{name:'Edit Result',exact:true}).uncheck();
  const geometry=[];for(const width of [360,400,600,1200,1800]){
    await page.setViewportSize({width,height:1400});
    const sample=await editor.evaluate(async el=>{await el.updateComplete;for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));return [...el.shadowRoot.querySelectorAll('.pane-head')].map(header=>{const edit=header.querySelector('vaadin-checkbox')?.getBoundingClientRect(),buttons=[...header.querySelectorAll('.pane-actions vaadin-button')].map(b=>b.getBoundingClientRect());return {narrow:header.classList.contains('narrow'),same:buttons.every(b=>Math.abs(b.top-buttons[0].top)<1),below:!edit||buttons.every(b=>b.top>=edit.bottom),separate:buttons[0].bottom<=buttons[1].top&&buttons[1].bottom<=buttons[2].top};});});
    const baselines=await files.evaluate(el=>{
      const marker=node=>{const span=document.createElement('span');span.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline;line-height:0';node.append(span);return span;};
      const measure=nodes=>{const marks=nodes.map(marker);const values=marks.map(node=>node.getBoundingClientRect().top);marks.forEach(node=>node.remove());return values;};
      const active=el.shadowRoot.querySelector('#mount')?.querySelector('ha-ops-cm6-prototype');
      const pane=[...active.shadowRoot.querySelectorAll('.pane-head')].filter(header=>!header.classList.contains('narrow')).map(header=>measure([...header.querySelectorAll('.pane-actions vaadin-button')]));
      const heading=el.shadowRoot.querySelector('[data-file="representative"] .heading'),name=heading.querySelector('.filename'),tools=heading.querySelector('.file-tools'),reload=tools.querySelector('vaadin-button');
      const wrapLabel=tools.querySelector('vaadin-checkbox').querySelector('[slot="label"]');
      const file=measure([name,reload]),toolsBelow=tools.getBoundingClientRect().top>=name.getBoundingClientRect().bottom;
      const toolsBaseline=wrapLabel?measure([wrapLabel,reload]):[];
      return {pane,file,toolsBelow,toolsBaseline};
    });
    check(baselines.pane.every(row=>Math.max(...row)-Math.min(...row)<=1)&&(baselines.toolsBelow||Math.max(...baselines.file)-Math.min(...baselines.file)<=1)&&(!baselines.toolsBaseline.length||Math.max(...baselines.toolsBaseline)-Math.min(...baselines.toolsBaseline)<=1),'Actual responsive filename/tools and wide action text baselines align: '+JSON.stringify(baselines));
    const layout=await editor.evaluate(el=>{
      const box=el.getBoundingClientRect(),mount=el.parentElement.getBoundingClientRect(),source=el.shadowRoot.querySelector('#proposed').getBoundingClientRect(),result=el.shadowRoot.querySelector('[data-pane-header="result"]').getBoundingClientRect();
      return {lane:source.left-box.left,rightGap:box.right-source.right,unusedWidth:mount.width-box.width,resultGap:result.top-source.bottom,headings:el.shadowRoot.querySelectorAll('.pane-head h2').length,technical:el.shadowRoot.textContent.includes('Synthetic YAML only;')};
    });
    check(Math.abs(layout.lane-24)<=1&&Math.abs(layout.rightGap)<=1&&Math.abs(layout.unusedWidth)<=1&&Math.abs(layout.resultGap-20)<=1&&layout.headings===0&&!layout.technical,'Panes use the full card width outside the 24px page-scroll lane, with a separate Result group: '+JSON.stringify(layout));
    check(sample.every(p=>p.narrow?p.below&&p.separate:p.same),'Entire intrinsic action group wraps together.');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No page horizontal overflow.');geometry.push({width,sample});
  }
  check(await editor.locator('.block-status,[data-shared-block-status]').count()===0,'Block summary removed.');
  await editor.evaluate(el=>{el.comparisonError='Injected bounded comparison refusal';el.requestUpdate();});await editor.getByRole('alert').filter({hasText:'Injected bounded comparison refusal'}).waitFor();await editor.evaluate(el=>{el.comparisonError='';el.requestUpdate();});
  const identityPosition=()=>files.evaluate(el=>{const heading=el.shadowRoot.querySelector('[data-file="representative"] .heading'),name=heading.querySelector('.filename'),range=document.createRange();range.selectNodeContents(name);return {glyph:range.getBoundingClientRect().top-heading.getBoundingClientRect().top,identity:heading.querySelector('.file-identity').getBoundingClientRect().height};});
  for(const width of [360,400,1200]){
    await page.setViewportSize({width,height:1400});const openIdentity=await identityPosition();
    await files.getByRole('button',{name:'Collapse fixture.yaml',exact:true}).click();const closedIdentity=await identityPosition();
    check(Math.abs(openIdentity.glyph-closedIdentity.glyph)<=1&&openIdentity.identity===closedIdentity.identity,'Closed/open filename glyph baseline is independent of tools.');
    await expand('fixture.yaml').click();await editor.locator('.paired-row').first().waitFor();
  }
  await select('fixture.yaml').uncheck();await expand('universal.yaml').click();await editor.locator('#edit .cm-editor').waitFor({state:'visible'});check(await editor.evaluate(el=>el.session.state.doc.toString())===before.text,'A→B→A preserves exact draft.');
  await select('universal.yaml').uncheck();check(await editor.count()===1,'Final deselection keeps inspection open.');
  await files.getByRole('button',{name:'Collapse universal.yaml',exact:true}).click();check(await files.locator('.cm-editor').count()===0,'Explicit final collapse releases all views.');
  await page.evaluate(()=>{delete window._inspectedFile;delete window._inspectedSession;});
  return {ok:true,geometry,selected:await files.evaluate(el=>el.getSelectedIntentions())};
}
