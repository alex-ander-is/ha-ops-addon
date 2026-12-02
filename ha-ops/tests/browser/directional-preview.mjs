async (page) => {
  // Run as a browser_run_code fixture against a newly started local harness.
  const check = (condition, message) => {
    if (!condition) throw Error(message);
  };
  check(/^http:\/\/127\.0\.0\.1:\d+\/api\/hassio_ingress\/local-ha-ops\/$/.test(page.url()),
    'This test applies a YAML fixture. Open a fresh loopback dev harness first.');
  check(await page.evaluate(async () => {
    const response = await fetch('__dev_harness__/diagnostics', {cache: 'no-store'});
    return response.ok && response.headers.get('content-type')?.includes('application/json');
  }), 'The loopback server must expose the dev harness diagnostics endpoint');
  const requests = [];
  const record = request => {
    if (/\/native-(tree|preview|preview-file|review-apply|apply)(\?|$)/.test(request.url())) {
      requests.push({url: request.url(), from: request.postData()});
    }
  };
  page.on('request', record);
  try {
    await page.reload();
    const save = page.getByTestId('native-preview-save');
    const apply = page.getByTestId('native-preview-apply');
    const warning = page.getByTestId('native-preview-warning');
    const log = page.getByTestId('operation-log');
    const help = page.getByTestId('native-live-write-warning');
    await warning.waitFor();
    check(await save.isDisabled() && await apply.isDisabled(), 'Both Preview buttons require source and scope');
    check(/Refresh Git Source.*Confirm Selection/.test(await warning.innerText()), 'Warning identifies both missing prerequisites');
    check(await page.locator('main').evaluate(element => element.firstElementChild.classList.contains('top-grid')),
      'The operator header and Log precede the Change List');
    check(await help.count() === 0, 'Idle Log does not link to access recovery');

    const structure = page.getByTestId('tracked-structure');
    const node = path => structure.locator(`[data-tree-path="${path}"]`);
    const track = path => structure.locator(`[data-track-path="${path}"] input`);
    await node('homeassistant').waitFor();
    const grid = structure.getByTestId('native-folders');
    check(await grid.evaluate(element => [...element.querySelectorAll('vaadin-grid-column')]
      .map(column => column.header).join(',') === 'Name,Details,Size,Track'),
      'The columns are Name, Details, Size, and Track');
    const icon = path => node(path).locator('[data-tree-icon]');
    check(await icon('homeassistant').getAttribute('data-tree-icon') === 'mdi:folder',
      'The MDI folder icon renders with the name');
    check(requests.filter(row => row.url.includes('/native-tree')).every(row => !row.url.includes('path=')),
      'Opening the structure only reads the root');
    await node('homeassistant').locator('.tree-disclosure').click();
    await node('homeassistant/.storage').waitFor();
    const cloud = 'homeassistant/.cloud';
    const reason = structure.locator(`[data-reason-path="${cloud}"]`);
    check((await node(cloud).innerText()).trim() === '.cloud'
      && (await reason.innerText()).includes('Excluded by policy · Known cloud credentials')
      && await track(cloud).isDisabled(),
      'The protected folder has its basename, a separate reason and a disabled tracking checkbox');
    check(await reason.evaluate(element => {
      const cell = element.closest('vaadin-grid-cell-content');
      return cell?.assignedSlot?.parentElement?.cellIndex === 1;
    }), 'The protection reason renders in the second grid cell');
    check(!requests.some(row => row.url.includes('path=homeassistant%2F.storage')), 'Expansion never reads the grandchild');
    // The explicitly loaded rows grow with the page, not an internal scroller.
    const tableBefore = await grid.evaluate(element => element.shadowRoot.querySelector('#table').scrollTop);
    await grid.hover();
    await page.mouse.wheel(0, 480);
    await page.waitForFunction(() => document.scrollingElement.scrollTop > 0);
    check(await node('homeassistant').evaluate(element => element.querySelector('.tree-disclosure')?.getAttribute('aria-expanded') === 'true'),
      'Page scrolling keeps homeassistant expanded');
    check(await grid.evaluate(element => element.shadowRoot.querySelector('#table').scrollTop) === tableBefore,
      'The Grid does not consume vertical page scrolling');
    await page.evaluate(() => window.scrollTo(0,0));
    await node('homeassistant/.storage').waitFor();
    await node('homeassistant/.storage').locator('.tree-disclosure').click();
    const file = node('homeassistant/.storage/core.config');
    await file.waitFor();
    check(await icon('homeassistant/.storage/core.config').getAttribute('data-tree-icon') === 'mdi:file-outline',
      'Files use the generic MDI outline');
    check(await file.evaluate(element => !element.querySelector('.tree-disclosure')), 'A file has no disclosure toggle');
    check((await file.innerText()).includes('core.config') && !(await file.innerText()).includes('homeassistant/'),
      'A nested row displays only the basename');
    await track('homeassistant').press('Space');
    await track('homeassistant/.storage').press('Space');
    const parentMixed = () => structure.locator('[data-track-path="homeassistant"]').evaluate(element => element.indeterminate);
    check(await parentMixed(), 'A recursively selected parent with an excluded child is mixed');
    const rootRead = page.waitForResponse(response => /\/native-tree\?page=0/.test(response.url()) && response.ok());
    await page.getByTestId('native-refresh-tree').click();
    await rootRead;
    await track('homeassistant').waitFor();
    check(await parentMixed(), 'Refreshing the grid retains the draft');

    await page.getByTestId('native-prepare').click();
    await page.getByTestId('native-confirm').click();
    await page.getByRole('alertdialog', {name: 'Confirm folder configuration'})
      .getByRole('button', {name: 'Confirm Selection', exact: true}).click();
    await warning.waitFor({state: 'hidden'});

    const changes = page.getByTestId('change-list');
    const path = 'homeassistant/configuration.yaml';
    const row = changes.locator(`[data-file-path="${path}"]`);
    await save.click();
    await changes.getByRole('heading', {name: 'HA to Git'}).waitFor();
    await row.waitFor();
    check(!requests.some(request => request.url.includes('/native-preview-file')), 'Collapsed files make no detail requests');
    check(await changes.getByTestId('native-review-apply').count() === 0, 'Save Preview only shows Save actions');

    await apply.click();
    await changes.getByRole('heading', {name: 'Git to HA'}).waitFor();
    const intents = requests.filter(request => request.url.endsWith('/native-preview'))
      .map(request => JSON.parse(request.from).payload.direction);
    check(intents.join(',') === 'save,apply', 'Each action sends its own Preview direction');
    check(await changes.getByTestId('native-review-save').count() === 0, 'Apply Preview only shows Apply actions');
    await row.getByRole('button', {name: 'Expand diff for ' + path, exact: true}).click();
    const patchView = row.locator('pre.raw-file-patch');
    await patchView.waitFor({state:'visible'});
    const patchText = await patchView.innerText();
    check(patchText.includes('diff --git b/' + path + ' a/' + path) && /^@@ /m.test(patchText) && /^[+-][^+-]/m.test(patchText),
      'Expanded file shows its actual Git patch and changed hunk lines');
    const metadata = row.locator('.row-metadata');
    if (await metadata.count()) check(/^(?:UID \d+ → \d+(?: • GID \d+ → \d+)?(?: • Mode [0-7]{4} → [0-7]{4})?|GID \d+ → \d+(?: • Mode [0-7]{4} → [0-7]{4})?|Mode [0-7]{4} → [0-7]{4})$/.test(await metadata.innerText()),
      'Collapsed metadata groups only changed UID, GID and Mode fields in order');
    const detailRequests = requests.filter(request => request.url.includes('/native-preview-file'));
    check(detailRequests.length === 1 && detailRequests[0].url.includes('path=homeassistant%2Fconfiguration.yaml'),
      'Expanding one row loads only that file');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('0 / '), 'Opening the diff does not select the file');
    await row.locator('vaadin-checkbox input').press('Space');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('1 / '), 'File checkbox sets the exact intent');
    await changes.getByTestId('native-review-apply').click();
    check(await help.count() === 0, 'Review does not yet append a live-write entry');
    await changes.getByTestId('native-confirm-apply').click();
    const review = requests.find(request => request.url.endsWith('/native-review-apply'));
    const selected = JSON.parse(review.from).payload.selected;
    check(selected.length === 1 && selected[0] === path, 'Review receives exactly the checked file');
    const confirm = page.getByRole('alertdialog', {name: 'Apply reviewed patch?'});
    await confirm.getByRole('button', {name: 'Cancel', exact: true}).click();
    check(await help.count() === 0, 'Cancelling confirmation does not append an entry');
    const staleDialog = await changes.evaluateHandle(panel =>
      [...panel.shadowRoot.querySelectorAll('vaadin-confirm-dialog')].find(dialog => dialog.header === 'Apply reviewed patch?'));
    const history = page.getByTestId('git-history');
    await history.getByTestId('native-history').click();
    await history.getByRole('heading', {name: 'Reachable Git history'}).waitFor();
    check(await changes.getByTestId('native-confirm-apply').count() === 0,
      'Git History invalidates the stale Apply stage');
    check((await changes.getByTestId('native-selected-count').innerText()).includes('1 / '),
      'Invalidating Review preserves the selection');
    await staleDialog.evaluate(dialog => dialog.dispatchEvent(new Event('confirm', {bubbles:true})));
    await staleDialog.dispose();
    check(!requests.some(request => request.url.endsWith('/native-apply')),
      'A synthetic stale confirmation cannot dispatch Apply');
    await changes.getByTestId('native-review-apply').click();
    await changes.getByTestId('native-confirm-apply').click();
    await confirm.getByRole('button', {name: 'Apply to Home Assistant', exact: true}).click();
    await help.waitFor();
    await log.getByText('Apply validated', {exact: false}).waitFor();
    const orderedLog = await log.innerText();
    check(orderedLog.indexOf('I’m locked out!') < orderedLog.indexOf('Apply validated'),
      'The pre-write warning precedes later validation in the same Log');
    const link = help.getByRole('link', {name: 'I’m locked out!'});
    check(await link.getAttribute('href') === 'https://www.home-assistant.io/docs/locked_out/', 'The journal entry links to access recovery');
    check(/live Home Assistant configuration/.test(await help.innerText()), 'The journal explains why the link is present');
    check(await help.count() === 1, 'The entry survives successful completion exactly once');
    const reopened = page.waitForEvent('websocket', {predicate: socket => socket.url().endsWith('/ws')});
    await page.locator('ha-ops-app').evaluate(app => app.socket.close());
    await reopened;
    await page.waitForFunction(() => document.querySelector('ha-ops-app')?.connection === 'connected');
    check(await help.count() === 1, 'Same-page reconnect preserves one journal entry');
    return {passed: true, treeReads: requests.filter(request => request.url.includes('/native-tree')).length,
      detailReads: detailRequests.length, operationId: await help.getAttribute('data-operation-id')};
  } finally {
    page.off('request', record);
  }
}
