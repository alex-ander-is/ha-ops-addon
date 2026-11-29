async (page) => {
  // Execute through Shared MCP only against the disposable local dev harness.
  const check = (value, message) => { if (!value) throw Error(message); };
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()), 'Open the owned loopback harness first');
  const panel = page.getByTestId('tracked-structure');
  const app = page.locator('ha-ops-app');
  const original = await panel.evaluate(element => ({draft:structuredClone(element.draft),dirty:element.dirty}));
  // Parent template renders replace the child's runCommand callback. Observe
  // the stable parent boundary, which covers both WS and HTTP transports.
  await app.evaluate(element => {
    if (element.__folderProofObserver) throw Error('Another folder proof observer is active');
    const observer = {
      original:element.dispatchCommand,
      descriptor:Object.getOwnPropertyDescriptor(element,'dispatchCommand'),
      commands:[],results:[],
    };
    observer.wrapper = async function (...args) {
      const [command, _action, payload = {}] = args;
      observer.commands.push({command,payload:structuredClone(payload)});
      try {
        const result = await observer.original.apply(this,args);
        observer.results.push(result);
        return result;
      } catch (error) {
        observer.results.push({ok:false,error:String(error)});
        throw error;
      }
    };
    element.__folderProofObserver = observer;
    element.dispatchCommand = observer.wrapper;
  });
  try {
    const paths = {
      include:Array.from({length:100},(_,index)=>`homeassistant/folder-${index}`).concat('homeassistant/<literal>&"quoted"/'+'long'.repeat(200)),
      exclude:Array.from({length:40},(_,index)=>`homeassistant/excluded-${index}`),
    };
    await panel.evaluate(async (element, draft) => {element.draft=draft;element.setDraftDirty(true);await element.updateComplete;}, paths);
    const onPage = panel.locator('.folder-selection-lists').first();
    check(JSON.stringify(await onPage.locator('h3').allTextContents()) === JSON.stringify(['Include','Exclude']), 'Page h3 headings');
    check(JSON.stringify(await onPage.locator('code').allTextContents()) === JSON.stringify([...paths.include,...paths.exclude]), 'Page keeps every literal path and order');
    check(await onPage.locator('literal').count() === 0, 'Literal markup never becomes an element');
    const prepare = panel.getByTestId('native-prepare');
    check(await prepare.getAttribute('aria-describedby') === 'native-source-policy-help', 'Source help is associated with the native button');
    const help = await panel.locator('#native-source-policy-help').innerText();
    for (const text of ['without writing live Home Assistant files','new untracked additions','already tracked stay tracked','policy discrepancy','Run Preview again']) check(help.includes(text), 'Source help: '+text);
    const opener = panel.getByTestId('native-confirm');
    await opener.click();
    const dialog = panel.locator('vaadin-confirm-dialog.folder-selection-dialog');
    // The owner host can have no box; wait on actual slotted dialog content.
    const region = dialog.getByRole('region',{name:'Folder configuration paths'});
    await region.waitFor({state:'visible'});
    check(JSON.stringify(await region.locator('h3').allTextContents()) === JSON.stringify(['Include','Exclude']), 'Dialog h3 headings');
    check(JSON.stringify(await region.locator('code').allTextContents()) === JSON.stringify([...paths.include,...paths.exclude]), 'Dialog shares literal list rendering');
    const geometry = await dialog.evaluate(element => {
      const owner=element.shadowRoot.querySelector('vaadin-confirm-dialog-overlay');
      const overlay=owner.shadowRoot.querySelector('[part="overlay"]');
      const content=owner.shadowRoot.querySelector('[part="content"]');
      const footer=owner.shadowRoot.querySelector('[part="footer"]');
      const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
      return {viewport:{width:innerWidth,height:innerHeight},overlay:rect(overlay),footer:rect(footer),content:{height:content.clientHeight,scrollHeight:content.scrollHeight,overflow:getComputedStyle(content).overflowY},description:element.getAttribute('aria-description'),describedBy:element.getAttribute('aria-describedby')};
    });
    check(geometry.overlay.y >= 0 && geometry.overlay.bottom <= geometry.viewport.height + 1 && geometry.overlay.x >= 0 && geometry.overlay.right <= geometry.viewport.width + 1, 'Dialog is inside viewport');
    check(geometry.content.scrollHeight > geometry.content.height && geometry.content.overflow === 'auto', 'One native content scroller is active');
    check(geometry.footer.bottom <= geometry.viewport.height + 1, 'Native actions remain visible');
    check(!geometry.description && geometry.describedBy === 'folder-selection-description', 'Native public description reference prevents cached list announcements');
    await region.focus();
    await page.keyboard.press('PageDown');
    await page.waitForFunction(() => {
      const dialog=document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.shadowRoot.querySelector('.folder-selection-dialog');
      return dialog?.shadowRoot.querySelector('vaadin-confirm-dialog-overlay')?.shadowRoot.querySelector('[part="content"]').scrollTop > 0;
    });
    await region.locator('code').last().scrollIntoViewIfNeeded();
    for (const key of ['Tab','Tab','Tab','Tab','Shift+Tab','Shift+Tab']) {
      await page.keyboard.press(key);
      check(await dialog.evaluate(element => {
        let active=document.activeElement;while(active?.shadowRoot?.activeElement)active=active.shadowRoot.activeElement;
        while(active){if(active===element)return true;active=active.parentElement||active.getRootNode?.().host;}
        return false;
      }), 'Native modal retains focus for '+key);
    }
    await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
    await region.waitFor({state:'hidden'});
    check(await app.evaluate(element=>element.__folderProofObserver.commands.length) === 0, 'Opening/scrolling/Cancel sends no command');
    check(JSON.stringify(await panel.evaluate(element=>element.draft)) === JSON.stringify(paths), 'Cancel preserves draft');
    await opener.click();await region.waitFor({state:'visible'});await page.keyboard.press('Escape');await region.waitFor({state:'hidden'});
    check(await app.evaluate(element=>element.__folderProofObserver.commands.length) === 0, 'Escape sends no command');
    await panel.evaluate(async element=>{element.draft={include:[],exclude:[]};element.setDraftDirty(true);await element.updateComplete;});
    check(await onPage.getByText('(none)',{exact:true}).count() === 2, 'Empty page groups have explicit placeholders');
    await opener.click();await region.waitFor({state:'visible'});
    check(JSON.stringify(await region.locator('h3').allTextContents()) === JSON.stringify(['Include','Exclude']), 'Empty dialog headings');
    check(await region.getByText('(none)',{exact:true}).count() === 2, 'Empty dialog groups have explicit placeholders');
    await dialog.getByRole('button',{name:'Cancel',exact:true}).click();await region.waitFor({state:'hidden'});
    check(await app.evaluate(element=>element.__folderProofObserver.commands.length) === 0, 'Empty dialog Cancel sends no command');
    // One ordinary valid local-harness confirmation preserves the existing API.
    await panel.evaluate(async element=>{element.draft={include:['homeassistant'],exclude:[]};element.setDraftDirty(true);await element.updateComplete;});
    await opener.click();await region.waitFor({state:'visible'});
    await dialog.getByRole('button',{name:'Confirm Selection',exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.pending);
    const commands=await app.evaluate(element=>element.__folderProofObserver.commands);
    check(JSON.stringify(commands) === JSON.stringify([{command:'native_confirm_selection',payload:{include:['homeassistant'],exclude:[]}}]), 'Exactly one unchanged explicit confirmation command');
    const successful = await app.evaluate(element=>({results:element.__folderProofObserver.results}));
    check(successful.results.length === 1 && successful.results[0]?.ok === true, 'Server accepted the explicit confirmation successfully');
    await page.waitForFunction(() => {
      const config=document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.config;
      return config?.confirmed === true && JSON.stringify(config.selection?.include) === JSON.stringify(['homeassistant']) && JSON.stringify(config.selection?.exclude) === '[]';
    });
    check(await panel.evaluate(element=>element.config.confirmed === true && JSON.stringify(element.config.selection?.include) === JSON.stringify(['homeassistant']) && element.config.selection?.exclude?.length === 0), 'Confirmed configuration matches exact folder arrays');
    return {passed:true,geometry,commands,confirmed:true};
  } finally {
    try {
      await panel.evaluate((element, old) => {
        element.confirmOpen=false;element.draft=old.draft;element.setDraftDirty(old.dirty);
      }, original);
    } finally {
      await app.evaluate(element => {
        const observer=element.__folderProofObserver;
        if (!observer) return;
        if (element.dispatchCommand === observer.wrapper) {
          if (observer.descriptor) Object.defineProperty(element,'dispatchCommand',observer.descriptor);
          else delete element.dispatchCommand;
        }
        delete element.__folderProofObserver;
      });
    }
  }
}
