// Terrain-mode smoke test: real UI entry, touch-sized layout, brush changes, one drag stroke,
// undo, and migration of previously placed fishing-spot furniture.
import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:8080/';
let failures = 0;
const errors = [];
const check = (ok, label, detail) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || detail === undefined ? '' : ' -> ' + JSON.stringify(detail)));
  if (!ok) failures++;
};

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    S.min = 600;
    S.intro = Object.assign({}, S.intro || {}, { off: 1 });
    startGame();
  });
  await page.waitForTimeout(1000);
  await page.evaluate(() => closePanel());
  await page.evaluate(() => startGarden(true));

  const tab = page.locator('#drawer .tab').filter({ hasText: 'Shape land' });
  check(await tab.count() === 1, 'terrain category is present');
  await tab.click();
  await page.locator('#drawer .terrain-panel').waitFor({ state: 'visible' });

  const panel = await page.locator('#drawer').evaluate(e => {
    const r = e.getBoundingClientRect();
    return { height: r.height, viewport: innerHeight, width: r.width };
  });
  check(panel.height <= panel.viewport * 0.42, 'terrain panel stays compact on mobile', panel);

  const tools = page.locator('#drawer .terrain-tool');
  check(await tools.count() === 3, 'Raise, Lower and Smooth are visible');
  await page.getByRole('button', { name: /Lower/ }).click();
  check(await page.getByRole('button', { name: /Lower/ }).getAttribute('aria-pressed') === 'true', 'Lower activates');
  await page.getByRole('button', { name: /Smooth/ }).click();
  check(await page.getByRole('button', { name: /Smooth/ }).getAttribute('aria-pressed') === 'true', 'Smooth activates');
  await page.getByRole('button', { name: 'Raise' }).click();
  await page.getByRole('button', { name: 'Large' }).click();
  check(await page.getByRole('button', { name: 'Large' }).getAttribute('aria-pressed') === 'true', 'brush size selection works');
  const undo = page.getByRole('button', { name: /Undo/ });
  check(await undo.isDisabled(), 'Undo is disabled before a stroke');

  // Find a visible land coordinate that the game itself considers editable.
  const point = await page.evaluate(() => {
    for (let y = 48; y < innerHeight * 0.58; y += 12) {
      for (let x = 18; x < innerWidth - 18; x += 12) {
        const p = screenToWorld(x, y);
        if (coast(p.x, p.y) > 24 && !terrainProtected(p.x, p.y)) {
          const q = screenToWorld(x + 22, y + 8);
          if (coast(q.x, q.y) > 24 && !terrainProtected(q.x, q.y)) return { x, y, x2: x + 22, y2: y + 8 };
        }
      }
    }
    return null;
  });
  check(!!point, 'a safe visible island brush position exists', point);
  if (point) {
    // Regression: a stationary mobile tap must apply one terrain stamp without crashing the page.
    await page.touchscreen.tap(point.x, point.y);
    await page.waitForTimeout(450);
    const afterTap = await page.evaluate(() => ({
      deltas: Object.keys((HM.terrainByIsland || {})[island.type] || {}).length,
      undo: TERRAIN_UNDO.length,
      started,
      buildMode
    }));
    check(afterTap.deltas > 0 && afterTap.undo > 0, 'a single mobile tap applies a terrain stamp', afterTap);
    check(!page.isClosed(), 'page remains alive after a single terrain tap');
    if (afterTap.undo > 0) await undo.click();
    await page.waitForTimeout(150);
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.mouse.move(point.x2, point.y2, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(450);
    const afterStroke = await page.evaluate(() => ({
      deltas: Object.keys((HM.terrainByIsland || {})[island.type] || {}).length,
      undo: TERRAIN_UNDO.length,
      mode: gCat,
      started,
      buildMode
    }));
    check(afterStroke.deltas > 0 && afterStroke.undo > 0, 'a real drag stroke changes saved terrain', afterStroke);
    check(await undo.isEnabled(), 'Undo enables after a successful stroke');
    await undo.click();
    const afterUndo = await page.evaluate(() => ({
      deltas: Object.keys((HM.terrainByIsland || {})[island.type] || {}).length,
      undo: TERRAIN_UNDO.length
    }));
    check(afterUndo.deltas === 0 && afterUndo.undo === 0, 'Undo restores the original terrain', afterUndo);
  }

  // Exercise the actual save-loader migration without overwriting the current QA character.
  const migration = await page.evaluate(() => {
    const fixture = newSave();
    fixture.v = 6;
    fixture.gold = 100;
    fixture.deco = [{ t: 'rodrack', x: 12, y: 12 }, { t: 'rodrack', x: 14, y: 12 }];
    fixture.isles = { meadow: { deco: [{ t: 'rodrack', x: 8, y: 8 }] } };
    store.set(SKEY, fixture);
    const migrated = loadSave();
    gCat = 'sea';
    const seaItems = catIds();
    return {
      gold: migrated.gold,
      homeRacks: migrated.deco.filter(o => o.t === 'rodrack').length,
      nestedRacks: migrated.isles.meadow.deco.filter(o => o.t === 'rodrack').length,
      rackStillBuildable: seaItems.includes('rodrack'),
      rackLegacy: !!(DECO.rodrack && DECO.rodrack.legacy),
      rackInteraction: typeof deckFishAct
    };
  });
  check(migration.gold === 220, 'legacy racks receive a one-time 40-gold refund each', migration);
  check(migration.homeRacks === 0 && migration.nestedRacks === 0, 'legacy racks are removed from saved islands', migration);
  check(!migration.rackStillBuildable && migration.rackLegacy, 'fishing spots are hidden while save-code compatibility is retained', migration);
  check(migration.rackInteraction === 'undefined', 'old rack-based fishing interaction is removed', migration);

  check(errors.length === 0, 'no uncaught browser exceptions', errors);
  await context.close();
} finally {
  await browser.close();
}
console.log(failures ? failures + ' TERRAIN SMOKE CHECK(S) FAILED' : 'ALL TERRAIN SMOKE CHECKS PASSED');
process.exit(failures ? 1 : 0);
