async (page) => {
  // Shared MCP browser_run_code fixture; only a disposable loopback harness.
  const check = (value, message) => { if (!value) throw Error(message); };
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()), 'Open a disposable loopback harness first');
  const requests = [];
  const observe = request => { if (/\/native-(tree|prepare|confirm-selection)(\?|$)/.test(request.url())) requests.push(request.url()); };
  page.on('request', observe);
  try {
    check(await page.evaluate(async () => (await fetch('__dev_harness__/tree-scenario', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'inventory=complete'})).ok), 'Seed the inert tree fixture');
    await page.reload();
    const panel = page.getByTestId('tracked-structure');
    const grid = panel.getByTestId('native-folders');
    await panel.locator('.tree-selection-footer .folder-selection-lists > section').first().waitFor();
    const summaryLayout = await panel.locator('.tree-selection-footer .folder-selection-lists').evaluate(container => {
      const available=container.getBoundingClientRect();
      return [...container.children].map(section => {
        const bounds=section.getBoundingClientRect();
        return {width:bounds.width,available:available.width,top:bounds.top,bottom:bounds.bottom};
      });
    });
    check(summaryLayout.length>0 && summaryLayout.every((section,index)=>Math.abs(section.width-section.available)<=1
      && (!index || section.top>=summaryLayout[index-1].bottom)), 'Selection summary sections stack vertically at full available width');
    const node = path => panel.locator(`.tree-name[data-tree-path="${path}"]:visible`);
    const track = path => panel.locator(`vaadin-checkbox[data-track-path="${path}"]:visible`);
    const details = path => panel.locator(`[data-reason-path="${path}"]:visible`);
    const size = path => panel.locator(`[data-size-path="${path}"]:visible`);
    const expand = async path => {
      await node(path).waitFor();
      if (!await node(path).evaluate(el => el.querySelector('.tree-disclosure')?.getAttribute('aria-expanded') === 'true')) await node(path).locator('.tree-disclosure').click();
      await page.waitForFunction(path => {
        const panel=document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]');
        const branch=panel?.treeBranches.get(path);
        return branch && !branch.loading && panel.shadowRoot.querySelector('vaadin-grid').items.some(row=>row.path.startsWith(path+'/'));
      }, path);
    };
    await node('homeassistant').waitFor();
    await page.evaluate(()=>{window.__treeCopyWrites=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async path=>window.__treeCopyWrites.push(path)}});});
    const homeCopy = () => node('homeassistant').getByRole('button',{name:'Copy full path homeassistant',exact:true});
    const initial = await panel.evaluate(n=>JSON.stringify({draft:n.draft,dirty:n.dirty,expanded:[...n.treeExpanded]}));
    const initialReads = requests.length;
    await node('homeassistant').locator('.tree-basename').click();
    await homeCopy().locator('path').click();await homeCopy().press('Enter');await homeCopy().press('Space');
    check(await page.evaluate(()=>JSON.stringify(window.__treeCopyWrites)==='["homeassistant","homeassistant","homeassistant"]'),'Pointer SVG, Enter and Space copy exactly once each');
    check(await panel.evaluate(n=>JSON.stringify({draft:n.draft,dirty:n.dirty,expanded:[...n.treeExpanded]}))===initial && requests.length===initialReads,'Name and copy preserve tree, scope and reads');
    await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('owned denial');});
    await homeCopy().click();await panel.locator('.copy-status').getByText('Could not copy.',{exact:false}).waitFor();
    check(await panel.locator('.copy-status code').innerText()==='homeassistant','Denied copy exposes exact selectable path');
    check(await panel.locator('.copy-status code').evaluate(el=>getComputedStyle(el).userSelect)==='text','Recovery path can be selected');
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined}));await homeCopy().click();
    check((await panel.locator('.copy-status').innerText()).includes('Select and copy'),'Unavailable API offers honest manual recovery');
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async path=>window.__treeCopyWrites.push(path)}}));
    await node('homeassistant').locator('.tree-disclosure').press('Enter');
    await details('homeassistant/.storage').waitFor();
    const afterExpand=requests.length;await node('homeassistant').locator('.tree-disclosure').press('Space');
    check(await node('homeassistant').locator('.tree-disclosure').getAttribute('aria-expanded')==='false' && requests.length===afterExpand,'Folder Enter expands and Space collapses once');
    check(await grid.evaluate(el => el.allRowsVisible && Array.isArray(el.items) && el.dataProvider === el._arrayDataProvider), 'Use allRowsVisible with explicit items');
    check(await grid.evaluate(el => [...el.querySelectorAll('vaadin-grid-column')].map(col => col.header).join(',') === 'Name,Details,Size,Track'), 'Details header');
    check((await details('addon_configs/9336c2b0_zigbee2mqtt').innerText()).includes('Zigbee2MQTT · Running'), 'Running exact slug');
    check((await details('addon_configs/61804cda_zigbee2mqtt').innerText()).includes('Zigbee2MQTT · Stopped'), 'Stopped same-name exact slug');
    await expand('homeassistant');
    if (!await track('homeassistant').evaluate(el => el.checked && !el.indeterminate)) await track('homeassistant').locator('input').press('Space');
    await expand('homeassistant/.storage');
    check(/^(?:[0-9.]+ (?:B|KB|MB|GB)|Partial: [0-9.]+ (?:B|KB|MB|GB)|Size unavailable)$/.test(await size('homeassistant').innerText()), 'Observed folder size has explicit units/status');
    check(/^[0-9.]+ (?:B|KB|MB|GB)$/.test(await size('homeassistant/.storage/core.config').innerText()), 'Ordinary file size renders with chosen units');
    const eligible = track('homeassistant/.storage/core.config');
    const protectedBox = track('homeassistant/.storage/auth');
    check(await eligible.evaluate(el => el.checked && !el.indeterminate && !el.disabled), 'Eligible file follows selected folder and allows exact exceptions');
    check(await protectedBox.evaluate(el => !el.checked && el.disabled), 'Protected file cannot enter desired tracking even when indexed');
    await track('homeassistant').locator('input').press('Space');
    check(await eligible.evaluate(el => !el.checked) && await protectedBox.evaluate(el => !el.checked), 'Folder bulk updates eligible desired tracking while protected file remains excluded');
    await track('homeassistant').locator('input').press('Space');
    check((await details('homeassistant/.storage/auth').innerText()).includes('Excluded by policy · Known storage credentials'), 'Storage policy explanation');
    check((await details('homeassistant/.storage/auth').innerText()).includes('In Git index'), 'Actual index diagnostic remains separate from policy');
    check((await details('homeassistant/.cloud').innerText()).includes('Excluded by policy · Known cloud credentials'), 'Cloud policy explanation');
    await expand('homeassistant/wide');
    const count = () => grid.evaluate(el => el.items.filter(row => row.path.startsWith('homeassistant/wide/') && row.kind !== 'continuation').length);
    check(await count() === 50, 'First wide page has50 children');
    check(!requests.some(url => url.includes('path=homeassistant%2Fwide%2Fzz-directory')), 'No grandchild read');
    const more = panel.locator('[data-tree-focus="more"][data-tree-focus-path="homeassistant/wide"]:visible');
    await more.press('Enter');
    await page.waitForFunction(() => {
      const panel = document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]');
      return panel?.treeBranches.get('homeassistant/wide')?.pages === 2 && panel.shadowRoot.querySelector('vaadin-grid').items.filter(row=>row.path.startsWith('homeassistant/wide/') && row.kind!=='continuation').length === 100;
    });
    check(await count() === 100, 'Explicit Load more adds exactly50 children');
    const scrolling = await grid.evaluate(el => { const table=el.shadowRoot.querySelector('#table');return {top:table.scrollTop,height:table.clientHeight,scrollHeight:table.scrollHeight}; });
    await grid.hover(); await page.mouse.wheel(0,600);
    await page.waitForFunction(() => document.scrollingElement.scrollTop > 0);
    check(await grid.evaluate(el => el.shadowRoot.querySelector('#table').scrollTop) === scrolling.top, 'Page scroll leaves Grid vertical offset unchanged');
    check(scrolling.height >= scrolling.scrollHeight - 1, 'Last row is inside grown Grid');
    const before = requests.length;
    await panel.getByTestId('native-refresh-tree').click();
    await page.waitForFunction(() => {
      const panel=document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]');
      return panel && !panel.treeRefreshing && panel.treeBranches.get('homeassistant/wide')?.pages === 2;
    });
    check(await node('homeassistant/wide').evaluate(el=>el.querySelector('.tree-disclosure')?.getAttribute('aria-expanded') === 'true'), 'Recycled/programmatically synchronized toggles cannot collapse wide during Refresh');
    check(await count() === 100 && await eligible.evaluate(el=>el.checked), 'Refresh keeps expanded loaded extent and draft');
    check(!requests.slice(before).some(url=>url.includes('/native-prepare')||url.includes('/native-confirm-selection')), 'Tree refresh does not prepare or confirm');
    for (const mode of ['absent','failed','malformed','complete']) {
      await page.evaluate(async mode => fetch('__dev_harness__/tree-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'inventory='+mode}), mode);
      await panel.getByTestId('native-refresh-tree').click();
      await page.waitForFunction(() => !document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.treeRefreshing);
      const text=await details('addon_configs/9336c2b0_zigbee2mqtt').innerText();
      check(text.includes(mode==='absent'?'No matching installed App':mode==='complete'?'Running':'Installed App status unavailable'), 'Inventory mode '+mode);
    }
    for(const role of ['copy','disclosure','checkbox']){
      const target=panel.locator(`[data-tree-focus="${role}"][data-tree-focus-path="homeassistant"]:visible`);
      if(role==='checkbox')await target.locator('input').focus();else await target.focus();await panel.evaluate(async n=>await n.refreshTree());
      check(await panel.evaluate((n,role)=>{let el=n.treeFocus();while(el&&!el.dataset?.treeFocus)el=el.parentElement||el.getRootNode()?.host;return el?.dataset.treeFocus===role&&el.dataset.treeFocusPath==='homeassistant';},role),'Refresh retains canonical '+role+' focus');
    }
    const reuse=await panel.evaluate(async n=>{
      const root=document.createElement('div');root.dataset.testid='renderer-proof';n.shadowRoot.append(root);
      const a={path:'homeassistant/a',name:'a',kind:'directory',hasChildren:true,level:1},b={...a,path:'homeassistant/b',name:'b'};
      const calls=[],original=n.toggleTree;n.toggleTree=(...args)=>calls.push(args);
      try{n.treeName(root,null,{item:a});n.treeName(root,null,{item:b});root.querySelector('.tree-disclosure').click();root.querySelector('.path-copy').click();await Promise.resolve();
        const path=window.__treeCopyWrites.at(-1);n.treeName(root,null,{item:{kind:'continuation',branch:'',name:'Load more'}});const continuation=!root.querySelector('.path-copy');
        n.treeName(root,null,{item:{...b,hasChildren:false}});return {calls,path,continuation,leaf:!root.querySelector('.tree-disclosure')};
      }finally{n.toggleTree=original;root.remove();}
    });
    check(JSON.stringify(reuse.calls)==='[["homeassistant/b",true]]'&&reuse.path==='homeassistant/b'&&reuse.continuation&&reuse.leaf,'Actual renderer reuse binds B only; continuation and leaf stay distinct');
    return {passed:true,width:await page.evaluate(()=>innerWidth),treeReads:requests.filter(url=>url.includes('/native-tree')).length,wideChildren:await count(),scrolling,copyKeyboard:true,manualRecovery:true,refreshFocus:true,rendererReuse:reuse};
  } finally { page.off('request', observe); }
}
