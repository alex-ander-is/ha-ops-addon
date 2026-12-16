async (page) => {
  const check=(condition,message)=>{if(!condition)throw Error(message);};
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/#cm6-prototype$/.test(page.url()),'Use only the owned synthetic ingress.');
  const host=page.locator('ha-ops-cm6-prototype');await host.locator('.paired-row').first().waitFor();
  check(await host.evaluate(el=>!el.session.dirty&&!el.session.conflict),'Use a fresh coherent fixture; existing drafts are not test inputs.');
  check(await host.locator('vaadin-select').count()===1,'Only Direction selector remains.');
  const assertSharedStatus=async expectedPane=>{
    await page.waitForFunction(expectedPane=>{
      const el=document.querySelector('ha-ops-cm6-prototype'),root=el?.shadowRoot;
      if(!root)return false;
      const rows=root.querySelectorAll('[data-shared-block-status]'),status=rows[0];
      if(rows.length!==1||root.querySelector('[data-pane-header] .block-status')||status.previousElementSibling!==root.querySelector('#proposed')||status.nextElementSibling!==root.querySelector('[data-pane-header="result"]'))return false;
      const rect=status.getBoundingClientRect(),upper=root.querySelector('#proposed').getBoundingClientRect(),lower=status.nextElementSibling.getBoundingClientRect();
      if(rect.top<upper.bottom-.5||rect.bottom>lower.top+.5)return false;
      if(expectedPane===null)return !status.textContent.trim().startsWith('Result · Block')&&status.textContent.includes('Editing result.');
      const kind=expectedPane==='Proposed'?'source':'result',model=el.presentations[kind].model,index=model.findIndex(block=>block.key===el.active);
      return index>=0&&status.textContent.trim()===`${expectedPane} · Block ${index+1}/${model.length} · ${el.blockExtent(model[index])}`;
    },expectedPane,{timeout:5000});
  };
  const pixelSnapshot=async(text,editing)=>host.evaluate((el,{text,editing})=>{
    const view=editing?el.editor:el.included,root=el.shadowRoot,header=root.querySelector('[data-pane-header="result"]');
    const line=[...view.dom.querySelectorAll(editing?'.cm-line':'.paired-row-text')].find(node=>node.textContent===text);
    if(!line)throw Error('Pixel probe text not mounted: '+text);
    const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);let node=walker.nextNode();while(node&&!node.textContent.length)node=walker.nextNode();
    const range=document.createRange();range.setStart(node,0);range.setEnd(node,1);
    const box=range.getBoundingClientRect(),scroll=view.scrollDOM.getBoundingClientRect(),h=header.getBoundingClientRect(),check=header.querySelector('vaadin-checkbox').getBoundingClientRect();
    return {glyphY:box.top,glyphX:box.left-scroll.left,scrollerY:scroll.top,headerHeight:h.height,title:header.querySelector('h2').textContent,rightGap:h.right-check.right,outerScroll:window.scrollY,text:el.session.state.doc.toString(),revision:el.session.revision,selection:JSON.stringify(el.session.state.selection.toJSON())};
  },{text,editing});
  const assertStablePixels=(before,after)=>check(Math.abs(before.glyphY-after.glyphY)<=1&&Math.abs(before.glyphX-after.glyphX)<=1&&Math.abs(before.scrollerY-after.scrollerY)<=1&&before.headerHeight===after.headerHeight&&after.title==='Result'&&after.rightGap>=6&&after.rightGap<=8&&before.outerScroll===after.outerScroll&&before.text===after.text&&before.revision===after.revision&&before.selection===after.selection,JSON.stringify({before,after}));
  const resultControls = async page => {
  const host = page.locator("ha-ops-cm6-prototype");
  const check = (v, m) => { if (!v) throw Error(m); };
  const button = name => host.getByRole("button", {name, exact:true});
  const pane = kind => host.locator('[data-pane-header="'+kind+'"]');
  const nav = (kind, action) => pane(kind).locator('[data-action="'+action+'"]');
  const checkbox = name => host.getByRole("checkbox", {name, exact:true});
  const settle = () => host.evaluate(async el => {
    await el.updateComplete;
    for (let i=0;i<5;i++) await new Promise(resolve=>requestAnimationFrame(resolve));
  });
  const clean = async () => {
    await button("Clean All Changes").click();
    const modal = page.getByRole("alertdialog");
    await modal.getByRole("button",{name:"Clean All Changes",exact:true}).click();
    await settle();
  };
  const draft = () => host.evaluate(el=>el.session.state.doc.toString());
  const read = () => host.evaluate(el=>{
    const row=(id,key)=>el.shadowRoot.querySelector('#'+id+' [data-row-key="'+key+'"]');
    const describe=n=>n?{color:getComputedStyle(n).backgroundColor,sign:n.querySelector(".paired-sign")?.textContent,text:n.querySelector("[data-row-text]")?.textContent}:null;
    const source=el.proposed.scrollDOM, result=el.included.scrollDOM;
    return {
      proposed:[describe(row("proposed","t:4")),describe(row("proposed","b:4:0"))],
      result:[describe(row("included","t:4")),describe(row("included","b:4:0"))],
      heights:[source.clientHeight,result.clientHeight],
      offsets:[source.scrollTop,result.scrollTop]
    };
  });
  await page.setViewportSize({width:390,height:900});
  await host.locator("#proposed .paired-row").first().waitFor();
  await host.getByText("Live HA version",{exact:true}).waitFor();
  await host.getByText("To be committed to Git",{exact:true}).waitFor();
  check(await button("Reset Diff").count()===0,"Separate Reset Diff button remains.");
  check(await nav("source","previous").isDisabled(),"Previous is enabled on first block.");
  await nav("source","next").click();await settle();
  await nav("source","previous").click();await settle();
  check(await nav("source","previous").isDisabled(),"Previous wraps from first block.");
  await host.locator('#proposed [data-row-key="t:4"] [data-row-text]').click();
  const base=await draft();
  const before=await read();
  await nav("source","transfer").click();await settle();
  const after=await read();
  await assertSharedStatus("Result");
  check(after.proposed.map(x=>x.sign).join()==="−,+","Moved source signs disappeared.");
  check(after.proposed.every((x,i)=>x.color!==before.proposed[i].color),"Accepted source did not fade.");
  check(after.result.map(x=>x.sign).join()==="−,+","Result does not show applied replacement.");
  check(after.heights[0]===after.heights[1],"Editor viewports have different heights.");
  check(after.offsets[0]===after.offsets[1],"Transfer broke linked offsets.");
  await checkbox("Edit Result").click();await settle();
  await assertSharedStatus(null);
  await host.evaluate(el=>{
    const line=el.editor.state.doc.line(2);
    el.editor.dispatch({changes:{from:line.to,insert:" # manual"},userEvent:"input.type"});
  });
  await checkbox("Edit Result").click();await settle();
  const beforeBulk=await draft();
  check(beforeBulk.includes(" # manual"),"Manual edit was not saved in draft.");
  await button("Include All Changes").click();await settle();
  const afterBulk=await draft();
  check(afterBulk.includes(" # manual")&&afterBulk.includes("new_helper: included addition")&&!afterBulk.includes("obsolete: remove me"),"Bulk Include lost manual content or a proposed change.");
  await button("Undo").click();await settle();
  check(await draft()===beforeBulk,"Bulk Include is not one Undo step.");
  await button("Redo").click();await settle();
  check(await draft()===afterBulk,"Bulk Include redo differs.");
  await clean();
  check(await draft()===base,"Clean did not remove both accepted and manual edits.");
  await button("Undo").click();await settle();
  check(await draft()===afterBulk,"Clean Undo did not restore the entire draft.");
  await button("Redo").click();await settle();
  check(await draft()===base,"Clean redo differs.");
  return {ok:true,before,after,bulkIndependentManual:true,totalCleanUndoRedo:true};
};
  const directionCaptions = async page=>{
  const host=page.locator("ha-ops-cm6-prototype");
  await host.locator("#proposed .paired-row").first().waitFor();
  const select=host.locator("vaadin-select");
  const sourceLabel=name=>host.getByText(name,{exact:true});
  const check=(v,m)=>{if(!v)throw Error(m)};
  const evidence=[];
  for(const [direction,option,source,result] of [
    ["git-to-ha","Git → HA","Git version","To be applied to live HA"],
    ["ha-to-git","HA → Git","Live HA version","To be committed to Git"]
  ]){
    await select.click();
    await page.getByRole("option",{name:option,exact:true}).click();
    await sourceLabel(source).waitFor();
    await sourceLabel(result).waitFor();
    for(const width of [360,400,1200]){
      // Both editor rectangles are visible while checking their attached strips.
      await page.setViewportSize({width,height:1100});
      const inspect=async(editing)=>host.evaluate(async(el,{direction,editing})=>{
        await el.updateComplete;
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
        const color=value=>{context.clearRect(0,0,1,1);context.fillStyle=value;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].join();};
        const panes=['source','result'].map(kind=>{
          const header=el.shadowRoot.querySelector('[data-pane-header="'+kind+'"]'),strip=header.querySelector('.pane-caption');
          const view=kind==='source'?el.proposed:editing?el.editor:el.included;
          const a=strip.getBoundingClientRect(),b=view.scrollDOM.getBoundingClientRect(),pane=view.dom.parentElement.getBoundingClientRect();
          const actions=header.querySelector('.pane-actions').getBoundingClientRect();
          return {kind,caption:strip.textContent.trim(),gap:b.top-a.bottom,belowControls:a.top>=actions.bottom-.5,
            fullWidth:Math.abs(a.left-pane.left-1)<=1&&Math.abs(a.right-pane.right+1)<=1,
            distinctFill:color(getComputedStyle(strip).backgroundColor)!==color(getComputedStyle(view.dom).backgroundColor),
            height:view.scrollDOM.clientHeight,stripTop:a.top,stripBottom:a.bottom,scrollTop:view.scrollDOM.scrollTop,
            labelsFit:[...header.querySelectorAll('vaadin-button')].every(button=>{const range=document.createRange();range.selectNodeContents(button);const text=range.getBoundingClientRect(),box=button.getBoundingClientRect();return text.left>=box.left&&text.right<=box.right&&getComputedStyle(button).whiteSpace==='nowrap';})};
        });
        const shared=el.shadowRoot.querySelectorAll('[data-shared-block-status]'),status=shared[0];
        const sharedBetween=shared.length===1&&!el.shadowRoot.querySelector('[data-pane-header] .block-status')&&status.previousElementSibling===el.shadowRoot.querySelector('#proposed')&&status.nextElementSibling===el.shadowRoot.querySelector('[data-pane-header="result"]');
        return {direction:el.direction,expectedDirection:direction,editing,panes,sharedBetween,sharedSingleLine:status.getBoundingClientRect().height===34&&status.getAttribute('aria-label')===status.textContent.trim(),horizontalOverflow:document.documentElement.scrollWidth>innerWidth};
      },{direction,editing});
      const assertAttached=facts=>check(facts.direction===direction&&facts.sharedBetween&&facts.sharedSingleLine&&facts.panes.every(pane=>Math.abs(pane.gap)<=1.01&&pane.belowControls&&pane.fullWidth&&pane.distinctFill&&pane.labelsFit)&&facts.panes[0].height===facts.panes[1].height&&!facts.horizontalOverflow,JSON.stringify(facts));
      const before=await inspect(false);assertAttached(before);
      check(before.panes[0].caption===source&&before.panes[1].caption===result,'Direction captions stay exact.');
      await host.evaluate(el=>{el.proposed.scrollDOM.scrollTop=80;el.proposed.scrollDOM.dispatchEvent(new Event('scroll'));});
      const scrolled=await inspect(false);assertAttached(scrolled);
      check(scrolled.panes[0].scrollTop>0&&scrolled.panes.every((pane,index)=>Math.abs(pane.stripTop-before.panes[index].stripTop)<.5),'Inner scrolling leaves both caption strips fixed.');
      await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
      await host.locator('#edit .cm-editor').waitFor({state:'visible'});
      const editBefore=await inspect(true);assertAttached(editBefore);
      await host.evaluate(el=>{el.editor.scrollDOM.scrollTop=80;});
      const editScrolled=await inspect(true);assertAttached(editScrolled);
      check(editScrolled.panes[1].scrollTop>0&&Math.abs(editScrolled.panes[1].stripTop-editBefore.panes[1].stripTop)<.5,'Edit Result strip stays attached during native editor scrolling.');
      await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
      await host.evaluate(async el=>{el.included.scrollDOM.scrollTop=277;el.included.scrollDOM.dispatchEvent(new Event('scroll'));for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));});
      const pixelBefore=await pixelSnapshot('context_10: unchanged',false);
      for(let repeat=0;repeat<2;repeat++){
        await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();await host.locator('#edit .cm-editor').waitFor({state:'visible'});
        await host.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));});
        assertStablePixels(pixelBefore,await pixelSnapshot('context_10: unchanged',true));
        await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();await host.evaluate(async el=>{await el.updateComplete;for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));});
        assertStablePixels(pixelBefore,await pixelSnapshot('context_10: unchanged',false));
      }
      evidence.push({width,before,scrolled,editBefore,editScrolled,pixelBefore});
    }
  }
  return evidence;
};
  const resultControlsEvidence=await resultControls(page),directionCaptionEvidence=await directionCaptions(page);
  const directionDiscardEvidence=[];
  for(const direction of ['ha-to-git','git-to-ha']){
    check(await host.evaluate(el=>el.direction)===direction,'Direction regression starts from its clean expected direction.');
    await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
    await host.locator('#edit .cm-editor').waitFor({state:'visible'});
    await host.evaluate(el=>el.editor.dispatch({changes:{from:0,insert:'# direction draft KEEP\n'},userEvent:'input.type'}));
    await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
    await host.evaluate(el=>{el._directionProof={session:el.session,state:el.session.state,text:el.session.state.doc.toString()};});
    const option=direction==='ha-to-git'?'Git → HA':'HA → Git';
    const choose=async()=>{await host.locator('vaadin-select').click();await page.getByRole('option',{name:option,exact:true}).click();};
    await choose();
    let modal=page.getByRole('alertdialog',{name:'Change Direction?',exact:true});
    check(await modal.getByRole('button',{name:'Clean All Changes',exact:true}).count()===0,'Direction confirmation never claims recoverable Clean.');
    await modal.getByRole('button',{name:'Cancel',exact:true}).click();
    check(await host.evaluate(el=>el.session===el._directionProof.session&&el.session.state===el._directionProof.state),'Direction Cancel preserves session, draft and native history.');
    await choose();modal=page.getByRole('alertdialog',{name:'Change Direction?',exact:true});
    await modal.getByRole('button',{name:'Discard draft and switch',exact:true}).click();
    await page.waitForFunction(old=>{const el=document.querySelector('ha-ops-cm6-prototype');return el.direction!==old&&!el.session.dirty;},direction,{timeout:5000});
    await host.evaluate(async el=>await el.updateComplete);
    check(await host.getByRole('button',{name:'Undo',exact:true}).isDisabled(),'Explicit direction discard starts fresh native history.');
    check(await host.evaluate(el=>!el.message.includes('Undo')),'Direction success makes no Undo promise.');
    await host.evaluate(el=>delete el._directionProof);
    directionDiscardEvidence.push({direction,cancelPreserved:true,explicitDiscard:true});
  }
  const initial=await host.evaluate(el=>el.session.state.doc.toString());
  // Exercise the real editable document at a scrolled deletion, not a projection.
  check(await host.locator('.controls vaadin-checkbox').filter({hasText:'Edit Result'}).count()===0,'Edit Result belongs to the Result header.');
  check(await host.locator('[data-pane-header="result"]').getByRole('checkbox',{name:'Edit Result',exact:true}).count()===1,'One native Result edit control.');
  await page.setViewportSize({width:390,height:1100});
  await host.locator('#proposed [data-row-key="t:17"] [data-row-text]').click();
  await host.getByRole('button',{name:'Include Change',exact:true}).click();
  for(const width of [360,400,1200]){
    await page.setViewportSize({width,height:1100});
    for(const scrollTop of [337,357,377]){
      await host.evaluate(async(el,scrollTop)=>{
        el.included.scrollDOM.scrollTop=scrollTop;
        el.included.scrollDOM.dispatchEvent(new Event('scroll'));
        for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
      },scrollTop);
      const changedPixels=await pixelSnapshot('context_14: unchanged',false);
      for(let repeat=0;repeat<2;repeat++){
        await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
        await host.locator('#edit .cm-editor').waitFor({state:'visible'});
        await host.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));});
        assertStablePixels(changedPixels,await pixelSnapshot('context_14: unchanged',true));
        await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
        await host.evaluate(async el=>{await el.updateComplete;for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));});
        assertStablePixels(changedPixels,await pixelSnapshot('context_14: unchanged',false));
      }
    }
  }
  await page.setViewportSize({width:390,height:1100});
  await host.evaluate(el=>{el.included.scrollDOM.scrollTop=270;el.included.scrollDOM.dispatchEvent(new Event('scroll'));});
  await host.evaluate(async el=>{for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));el._editProof={text:el.session.state.doc.toString(),revision:el.session.revision,anchor:el.captureAnchor('result')};});
  await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
  await host.locator('#edit .cm-line').first().waitFor();
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-prototype');return el.editor&&el.captureAnchor('result').key===el._editProof.anchor.key;},undefined,{timeout:5000});
  check(await host.evaluate(el=>el.session.state===el.editor.state&&el.session.revision===el._editProof.revision&&el.session.state.doc.toString()===el._editProof.text),'Mode-only configuration preserves real bytes/revision and state ownership.');
  check(await host.getByRole('checkbox',{name:'Linked Scrolling',exact:true}).isEnabled(),'Linked Scrolling remains usable while editing.');
  check(await host.locator('#edit .cm-gutter').count()===2,'Native number/sign gutters retain the shared62px lane.');
  check(await host.locator('#edit .cm-deletedChunk').filter({hasText:'obsolete: remove me'}).count()>0,'Removed original remains visible and read-only.');
  const editable=host.locator('#edit .cm-line').filter({hasText:'context_10: unchanged'});
  await editable.click();await page.keyboard.press('End');await page.keyboard.type(' # edit regression');
  check(await host.evaluate(el=>el.session.state===el.editor.state&&el.session.state.doc.toString().includes('context_10: unchanged # edit regression')),'Real keyboard input changes only authoritative YAML.');
  check(await host.locator('#edit .cm-changedLine').count()>0,'Typed changes retain green comparison paint.');
  await host.getByRole('button',{name:'Undo',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString()===el._editProof.text),'Native Undo recovers exact pretyping draft.');
  for(const kind of ['source','result']){
    await host.evaluate((el,kind)=>{const view=kind==='source'?el.proposed:el.editor;view.scrollDOM.scrollTop=370;view.scrollDOM.dispatchEvent(new Event('scroll'));},kind);
    await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-prototype');return el.captureAnchor('source').key===el.captureAnchor('result').key;},undefined,{timeout:5000});
  }
  await host.evaluate(el=>{el._editProof.exit=el.captureAnchor('result');});
  await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-prototype');return !el.editor&&el.captureAnchor('result').key===el._editProof.exit.key;},undefined,{timeout:5000});
  const revealResult=host.locator('[data-pane-header="result"] [data-action="previous"]');
  if(await revealResult.isEnabled())await revealResult.click();
  await host.getByRole('button',{name:'Exclude Change',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Exiting edit and inverse retain exact original bytes.');
  await host.evaluate(el=>delete el._editProof);

  const mode=async(expected)=>page.waitForFunction(expected=>document.querySelector('ha-ops-cm6-prototype')?.shadowRoot.querySelector('[data-scroll-mode]')?.textContent===expected,expected,{timeout:5000});
  await mode('Linked by shared target rows.');
  await host.getByRole('checkbox',{name:'Linked Scrolling',exact:true}).click();await mode('Independent scrolling; Linked Scrolling is off.');
  await host.getByRole('checkbox',{name:'Linked Scrolling',exact:true}).click();await mode('Linked by shared target rows.');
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
  const singleMinus = async page=>{
  await page.setViewportSize({width:1200,height:1000});
  const host=page.locator("ha-ops-cm6-prototype");
  await host.locator("#proposed .paired-row").first().waitFor();
  const includes=host.locator('[data-pane-header="source"] [data-action="transfer"]');
  const returns=host.locator('[data-pane-header="result"] [data-action="transfer"]');
  const revision=()=>host.evaluate(el=>el.session.revision);
  const settle=()=>host.evaluate(async el=>{await el.updateComplete;for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));});
  const check=(test,message)=>{if(!test)throw Error(message);};
  const base=await host.evaluate(el=>el.session.targetText);
  const light=base.replace("light: off","light: on");
  const withoutObsolete=base.replace("obsolete: remove me\n","");
  const both=light.replace("obsolete: remove me\n","");
  const reset=async()=>{
    await host.getByRole("button",{name:"Clean All Changes",exact:true}).click();
    await page.getByRole("alertdialog",{name:"Clean All Changes?"}).getByRole("button",{name:"Clean All Changes",exact:true}).click();
    await settle();
  };
  const transfer=async key=>{
    await host.locator('#proposed [data-row-key="'+key+'"] [data-row-text]').click();
    const before=await revision();
    await includes.click({timeout:3000});
    await page.waitForFunction(old=>document.querySelector("ha-ops-cm6-prototype").session.revision>old,before,{timeout:4000});
    await settle();
  };
  const near=()=>host.evaluate(el=>{
    const kinds=(id)=>[...el.shadowRoot.querySelectorAll('#'+id+' .paired-row')].filter(row=>{
      const line=Number(row.dataset.targetLine);
      return line>=15&&line<=19||!line&&Number(row.dataset.boundary)>=15&&Number(row.dataset.boundary)<=19;
    }).map(row=>({key:row.dataset.rowKey,kind:row.dataset.rowKind,text:row.querySelector('[data-row-text]')?.textContent,sign:row.querySelector('.paired-sign')?.textContent}));
    return {proposed:kinds("proposed"),included:kinds("included"),text:el.session.state.doc.toString()};
  });
  const result=[];
  try{
    for(const lightFirst of [true,false]){
      if(lightFirst)await transfer("t:4");
      await transfer("t:17");
      const observed=await near();
      const colors=rows=>rows.filter(r=>["removed","added"].includes(r.kind));
      const actual=colors(observed.included);
      check(actual.length===1&&actual[0].kind==="removed"&&actual[0].text==="obsolete: remove me",JSON.stringify(actual));
      check(observed.included.some(r=>r.key==="t:16"&&r.kind==="neutral"&&r.text==="context_12: unchanged"),"Unchanged line 16 must remain neutral.");
      check(colors(observed.proposed).length===1&&colors(observed.proposed)[0].text==="obsolete: remove me","Full Proposed deletion stays visible.");
      check(await returns.isEnabled(),"Transferred deletion must be selected and reversible.");
      check(observed.text===(lightFirst?both:withoutObsolete),"Transferred bytes differ.");
      await returns.click();await settle();
      check((await near()).text===(lightFirst?light:base),"Inverse must preserve unrelated text and edits.");
      await host.getByRole("button",{name:"Undo",exact:true}).click();await settle();
      check((await near()).text===(lightFirst?both:withoutObsolete),"Native Undo of inverse must restore deletion.");
      await host.getByRole("button",{name:"Redo",exact:true}).click();await settle();
      check((await near()).text===(lightFirst?light:base),"Native Redo of inverse must preserve unrelated changes.");
      result.push({lightFirst,shown:actual,neutralContext:true,proposedHunkCleared:true,inverseUndoRedo:true});
      await reset();
    }
    await transfer("t:17");await transfer("t:4");
    const reversed=await near();
    check(reversed.text===both,"Reverse order did not produce the same exact draft.");
    check(reversed.included.filter(r=>["removed","added"].includes(r.kind)).length===1,"Reverse order changed the displayed deletion.");
    return {ok:true,result,reversedOrderExact:true};
  }finally{if(await host.evaluate(el=>el.session.dirty))await reset();}
};
  const singlePlus = async page=>{
  const host=page.locator("ha-ops-cm6-prototype");
  await host.locator("#proposed .paired-row").first().waitFor();
  const pick=host.locator('[data-pane-header="source"] [data-action="transfer"]'), back=host.locator('[data-pane-header="result"] [data-action="transfer"]');
  const included=host.locator('#included [data-row-kind="added"] [data-row-text]').filter({hasText:"new_helper: included addition"});
  const added=host.locator('#proposed [data-row-key="b:25:0"] [data-row-text]');
  const check=(test,msg)=>{if(!test)throw Error(msg);};
  const settle=()=>host.evaluate(async el=>{await el.updateComplete;for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r));});
  const reset=async()=>{await host.getByRole("button",{name:"Clean All Changes",exact:true}).click();await page.getByRole("alertdialog",{name:"Clean All Changes?"}).getByRole("button",{name:"Clean All Changes",exact:true}).click();await settle();};
  const attach=()=>host.evaluate(el=>{
    const scroller=view=>{
      const rect=view.scrollDOM.getBoundingClientRect();
      const bounds=n=>{const r=n.getBoundingClientRect();return [r.top-rect.top,r.bottom-rect.top];};
      const clipped=([top,end])=>top<rect.height-1&&end>1;
      const rows=[...view.contentDOM.querySelectorAll(".paired-row")].map(n=>({key:n.dataset.rowKey,kind:n.dataset.rowKind,plus:n.querySelector("[data-row-text]")?.textContent,...Object.fromEntries(["y","end"].map((k,i)=>[k,bounds(n)[i]]))})).filter(n=>clipped([n.y,n.end]));
      const gaps=[...view.contentDOM.querySelectorAll(".cm-gap")].map(bounds).filter(clipped);
      return {y:view.scrollDOM.scrollTop,gaps,rows};
    };
    const originalViews=[el.proposed,el.included];
    const snapshot=()=>({viewsRetained:el.proposed===originalViews[0]&&el.included===originalViews[1],proposed:scroller(el.proposed),included:scroller(el.included),textHasInsertion:el.session.state.doc.toString().includes("new_helper: included addition")});
    const frames=[snapshot()];el._singlePlusFrames=frames;
    el.shadowRoot.querySelector('[data-pane-header="source"] [data-action="transfer"]').addEventListener("click",()=>{
      queueMicrotask(()=>frames.push(snapshot()));
      requestAnimationFrame(()=>{frames.push(snapshot());requestAnimationFrame(()=>frames.push(snapshot()));});
    },{once:true});
  });
  const result=[];
  try{
    for(const width of [1100,390])for(const offset of [398,420]){
      await page.setViewportSize({width,height:1000});
      await host.evaluate((el,y)=>el.proposed.scrollDOM.scrollTop=y,offset);await settle();
      await added.click({timeout:3000});await settle();
      await attach();
      await pick.click();await settle();
      await included.waitFor({timeout:3000});
      check(await back.isEnabled(),"Transferred insertion must remain reversible.");
      const frames=await host.evaluate(el=>el._singlePlusFrames);
      const before=frames[0], paints=frames.slice(2);
      check(paints.length===2,JSON.stringify(frames));
      for(const frame of paints){
        const {proposed,included}=frame;
        const pack={width,offset,proposed:proposed.rows.map(r=>r.key),included:included.rows.map(r=>r.key),gaps:[proposed.gaps,included.gaps]};
        check(frame.textHasInsertion,"Draft missing the insertion.");
        check(frame.viewsRetained,"Compatible transfer must retain both native views.");
        check(!proposed.gaps.length&&!included.gaps.length,"Visible blank spacer after transfer: "+JSON.stringify(pack));
        check(proposed.rows.map(r=>r.key).join()===included.rows.map(r=>r.key).join(),"Panels disagree in first rendered frames: "+JSON.stringify(pack));
        const positives=included.rows.filter(r=>r.kind==="added");
        check(positives.length===1&&positives[0].plus==="new_helper: included addition","Expected one visible insertion: "+JSON.stringify(pack));
        check(proposed.rows.filter(r=>r.kind==="added").length===1,"Full Proposed insertion stays visible: "+JSON.stringify(pack));
        check(included.rows[0].key===before.included.rows[0].key,"Moving the block changed visible context.");
      }
      result.push({width,offset,insertion:paints[0].included.rows.find(r=>r.kind==="added"),visible:paints.map(f=>[f.proposed.rows.length,f.included.rows.length]),gaps:paints.map(f=>[f.proposed.gaps.length,f.included.gaps.length])});
      await back.click();await settle();
      check(!await host.evaluate(el=>el.session.state.doc.toString().includes("new_helper: included addition")),"Returning the insertion must restore exact baseline.");
      await reset();
    }
    return {ok:true,result};
  }finally{if(await host.evaluate(el=>el.session.dirty))await reset();}
};
  const stableTransfer={minus:await singleMinus(page),plus:await singlePlus(page)};
  const evidence=[];
  for(const width of [390,1200,390]){
    // Both pane scrollers must be physically visible to assess virtualization.
    await page.setViewportSize({width,height:1100});evidence.push({width,phase:'resize',...await settled()});
    check(await host.evaluate(el=>[...el.shadowRoot.querySelectorAll('.pane-actions vaadin-button')].every(button=>button.getBoundingClientRect().height>=32&&parseFloat(getComputedStyle(button).fontSize)>=13)),'All pane controls have a usable 32px target and 13px font.');
    for(const kind of ['source','result'])for(const fraction of [0,.3,.7,1]){
      await host.evaluate((el,{kind,fraction})=>{const view=kind==='source'?el.proposed:el.included;view.scrollDOM.scrollTop=(view.scrollDOM.scrollHeight-view.scrollDOM.clientHeight)*fraction;view.scrollDOM.dispatchEvent(new Event('scroll'));},{kind,fraction});
      evidence.push({width,kind,fraction,...await settled()});
    }
  }
  // Measuring a wrapped row in one unlinked pane must update both native maps.
  await host.getByRole('checkbox',{name:'Linked Scrolling',exact:true}).click();
  await mode('Independent scrolling; Linked Scrolling is off.');
  await host.evaluate(el=>{
    el.included.scrollDOM.scrollTop=93;
    el.included.scrollDOM.dispatchEvent(new Event('scroll'));
    el.proposed.scrollDOM.scrollTop=el.proposed.scrollDOM.scrollHeight;
    el.proposed.scrollDOM.dispatchEvent(new Event('scroll'));
  });
  await page.waitForFunction(()=>{
    const el=document.querySelector('ha-ops-cm6-prototype');
    const a=el.proposed.scrollDOM,b=el.included.scrollDOM;
    return Math.abs(a.scrollHeight-a.clientHeight-(b.scrollHeight-b.clientHeight))<1.5&&a.scrollTop>500&&Math.abs(b.scrollTop-93)<1;
  },undefined,{timeout:5000});
  evidence.push(await host.evaluate(el=>({phase:'unlinked asymmetric wrapped EOF',proposed:el.proposed.scrollDOM.scrollTop,included:el.included.scrollDOM.scrollTop,maxima:[el.proposed,el.included].map(view=>view.scrollDOM.scrollHeight-view.scrollDOM.clientHeight)})));
  check(await host.evaluate(el=>Math.abs(el.included.scrollDOM.scrollTop-93)<1),'Measuring the other pane preserves the independent Included anchor.');
  await host.getByRole('checkbox',{name:'Linked Scrolling',exact:true}).click();
  await mode('Linked by shared target rows.');await settled();
  await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();
  await host.locator('#edit .cm-editor').waitFor({state:'visible'});
  await mode('Linked by corresponding target lines while editing.');
  check(await host.evaluate(el=>el.editor.scrollDOM.clientHeight===el.proposed.scrollDOM.clientHeight),'Edit Result has the same usable viewport.');
  await host.getByRole('checkbox',{name:'Edit Result',exact:true}).click();await mode('Linked by shared target rows.');await settled();
  await host.locator('[data-pane-header="source"] [data-action="next"]').click();
  await settled();
  await page.waitForFunction(()=>{const el=document.querySelector('ha-ops-cm6-prototype');if(!el?.plan)return false;const row=el.plan.blockRows.source.get(el.selected.source)?.[0],key=el.plan.rows[row]?.key,element=[...el.proposed.dom.querySelectorAll('.paired-row')].find(node=>node.dataset.rowKey===key);if(!element||!element.classList.contains('active-block'))return false;const a=element.getBoundingClientRect(),b=el.proposed.scrollDOM.getBoundingClientRect();return a.bottom>b.top&&a.top<b.bottom;},undefined,{timeout:5000});
  await assertSharedStatus('Proposed');
  await host.getByRole('button',{name:'Include Change',exact:true}).click();await assertSharedStatus('Result');const accepted=await host.evaluate(el=>el.session.state.doc.toString());check(accepted!==initial,'Transfer changes only real R.');
  check(await host.getByRole('button',{name:'Include Change',exact:true}).isDisabled(),'Old source action is inactive after transfer.');
  await page.keyboard.press('Enter');check(await host.evaluate(el=>el.session.state.doc.toString())===accepted,'Repeated Enter cannot transfer an unselected source block.');
  await settled();await host.getByRole('button',{name:'Exclude Change',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Inverse restores exact bytes.');await settled();await assertSharedStatus('Proposed');
  await host.getByRole('button',{name:'Undo',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===accepted,'Native Undo retains transfer semantics.');
  await host.getByRole('button',{name:'Redo',exact:true}).click();check(await host.evaluate(el=>el.session.state.doc.toString())===initial,'Native Redo restores exact target result.');
  check(evidence.filter(sample=>sample.pageStrip!==undefined).every(sample=>sample.pageStrip>=24&&!sample.horizontalOverflow),'Left page-scroll strip and horizontal containment remain.');
  // Retain the established real Reload/conflict/Reset/Review route regression.
  const currentIndex=await host.evaluate(el=>el.presentations.source.model.findIndex(block=>block.key===el.selected.source));
  for(let index=0;index<currentIndex;index++)await host.locator('[data-pane-header="source"] [data-action="previous"]').click();
  await settled();
  check(await host.evaluate(el=>el.presentations.source.model.find(block=>block.key===el.selected.source)?.parts[0].from<el.session.targetText.indexOf('context_1')),'Select the light proposal before the source-overlap scenario.');
  await host.getByRole('button',{name:'Include Change',exact:true}).click();
  const beforeConflict=await host.evaluate(el=>el.session.state.doc.toString());
  await page.evaluate(async()=>{const response=await fetch('__dev_harness__/cm6-scenario',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:'source-overlap'})});if(!response.ok)throw Error('Owned scenario failed.');});
  await host.getByRole('button',{name:'Reload File',exact:true}).click();await host.getByRole('alert').waitFor();
  check(await host.evaluate(el=>el.session.state.doc.toString())===beforeConflict,'Reload source overlap preserves exact draft.');
  check(await host.getByRole('button',{name:'Review Draft',exact:true}).isDisabled(),'Conflict blocks Review.');
  await host.getByRole('button',{name:'Clean All Changes',exact:true}).click();let dialog=page.getByRole('alertdialog',{name:'Clean All Changes?'});await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString())===beforeConflict,'Reset Cancel is inert.');
  await host.getByRole('button',{name:'Clean All Changes',exact:true}).click();dialog=page.getByRole('alertdialog',{name:'Clean All Changes?'});await dialog.getByRole('button',{name:'Clean All Changes',exact:true}).click();
  check(await host.evaluate(el=>el.session.state.doc.toString()===el.session.target),'Reset uses newest target pair.');
  await host.getByRole('button',{name:'Review Draft',exact:true}).click();await page.waitForFunction(()=>document.querySelector('ha-ops-cm6-prototype')?.reviewResult?.noop===true,undefined,{timeout:5000});
  return {ok:true,evidence,stableTransfer,resultControlsEvidence,directionCaptionEvidence,directionDiscardEvidence,physicalMobile:'BLOCKED'};
}
