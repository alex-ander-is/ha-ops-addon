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
    const node = path => panel.locator(`vaadin-grid-tree-toggle[data-tree-path="${path}"]:visible`);
    const track = path => panel.locator(`vaadin-checkbox[data-track-path="${path}"]:visible`);
    const details = path => panel.locator(`[data-reason-path="${path}"]:visible`);
    const size = path => panel.locator(`[data-size-path="${path}"]:visible`);
    const expand = async path => {
      await node(path).waitFor();
      if (!await node(path).evaluate(el => el.expanded)) await node(path).click();
      await page.waitForFunction(path => {
        const panel=document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]');
        const branch=panel?.treeBranches.get(path);
        return branch && !branch.loading && panel.shadowRoot.querySelector('vaadin-grid').items.some(row=>row.path.startsWith(path+'/'));
      }, path);
    };
    await node('homeassistant').waitFor();
    check(await grid.evaluate(el => el.allRowsVisible && Array.isArray(el.items) && el.dataProvider === el._arrayDataProvider), 'Use allRowsVisible with explicit items');
    check(await grid.evaluate(el => [...el.querySelectorAll('vaadin-grid-column')].map(col => col.header).join(',') === 'Name,Details,Size,Track'), 'Details header');
    check((await details('addon_configs/9336c2b0_zigbee2mqtt').innerText()).includes('Zigbee2MQTT · Running'), 'Running exact slug');
    check((await details('addon_configs/61804cda_zigbee2mqtt').innerText()).includes('Zigbee2MQTT · Stopped'), 'Stopped same-name exact slug');
    await expand('homeassistant');
    if (!await track('homeassistant').evaluate(el => el.checked)) await track('homeassistant').locator('input').press('Space');
    await expand('homeassistant/.storage');
    check(/^(?:[0-9.]+ (?:B|KB|MB|GB)|Partial: [0-9.]+ (?:B|KB|MB|GB)|Size unavailable)$/.test(await size('homeassistant').innerText()), 'Observed folder size has explicit units/status');
    check(/^[0-9.]+ (?:B|KB|MB|GB)$/.test(await size('homeassistant/.storage/core.config').innerText()), 'Ordinary file size renders with chosen units');
    const eligible = track('homeassistant/.storage/core.config');
    const protectedBox = track('homeassistant/.storage/auth');
    check(await eligible.evaluate(el => el.checked && el.disabled), 'Eligible file inherits selected folder and remains read-only');
    check(await protectedBox.evaluate(el => !el.checked && el.disabled), 'Protected storage file stays unchecked');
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
    check(await node('homeassistant/wide').evaluate(el=>el.expanded), 'Recycled/programmatically synchronized toggles cannot collapse wide during Refresh');
    check(await count() === 100 && await eligible.evaluate(el=>el.checked), 'Refresh keeps expanded loaded extent and draft');
    check(!requests.slice(before).some(url=>url.includes('/native-prepare')||url.includes('/native-confirm-selection')), 'Tree refresh does not prepare or confirm');
    for (const mode of ['absent','failed','malformed','complete']) {
      await page.evaluate(async mode => fetch('__dev_harness__/tree-scenario',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'inventory='+mode}), mode);
      await panel.getByTestId('native-refresh-tree').click();
      await page.waitForFunction(() => !document.querySelector('ha-ops-app')?.querySelector('[data-testid="tracked-structure"]')?.treeRefreshing);
      const text=await details('addon_configs/9336c2b0_zigbee2mqtt').innerText();
      check(text.includes(mode==='absent'?'No matching installed App':mode==='complete'?'Running':'Installed App status unavailable'), 'Inventory mode '+mode);
    }
    return {passed:true,width:await page.evaluate(()=>innerWidth),treeReads:requests.filter(url=>url.includes('/native-tree')).length,wideChildren:await count(),scrolling};
  } finally { page.off('request', observe); }
}
