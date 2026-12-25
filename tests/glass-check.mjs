// GLASS-UI.md section 8 checks against the emulators (made-up deals): screenshots of windows, menus and messages,
// no sideways scrolling at 390 / 820 / 1360, nothing off the screen, keyboard focus visible, and no native controls left.
//   node tests/glass-check.mjs [outdir]   (inside `firebase emulators:exec`)
import fs from 'node:fs';
import path from 'node:path';
import { chromium, serve, wireNetwork, clearFirestore, signIn, ROOT, HERE } from './harness.mjs';
import { seed } from './look.mjs';

const OUT = process.argv[2] || path.join(HERE, 'out', 'glass');
const PORT = 5321, problems = [], errors = [];
const say = m => { problems.push(m); console.log('PROBLEM ' + m); };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await clearFirestore(); const deals = await seed();
  const srv = await serve(ROOT, PORT), browser = await chromium().launch();
  for (const theme of ['light', 'dark']) for (const [w, h] of [[1360, 860], [820, 1180], [390, 844]]) {
    const phone = w < 640, tag = `${w}-${theme}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${tag}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FAILED|net::/.test(m.text())) errors.push(`${tag}: ${m.text()}`); });
    await wireNetwork(page); await page.goto(`http://127.0.0.1:${PORT}/?emulator`); await signIn(page, 'carlos@totalchb.com');
    await page.waitForSelector('[data-app-ready]', { timeout: 20000 }); await page.waitForTimeout(1200);
    const snap = async n => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(OUT, `${n}-${tag}.png`) }); };
    const wide = async where => { const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) say(`${tag} ${where}: scrolls sideways by ${o}px`); };
    const inView = async (sel, where) => { const r = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, W: innerWidth, H: innerHeight }; }, sel);
      if (!r) return say(`${tag} ${where}: ${sel} not open`); if (r.l < -1 || r.r > r.W + 1 || r.t < -1 || r.b > r.H + 1) say(`${tag} ${where}: ${sel} off the screen ${JSON.stringify(r)}`); };
    const glass = async () => page.evaluate(() => !!window.Glass && document.documentElement.classList.contains('glass'));
    if (!await glass()) say(`${tag}: glass.js not running`);
    await wide('dashboard');
    await page.evaluate(id => window.__dispo.openTracker(id), deals[0].id); await page.waitForTimeout(500); await wide('tracker');
    // a menu near the bottom of the screen opens upward and stays on screen
    await page.evaluate(() => { const b = [...document.querySelectorAll('.task [data-menu="owner"]')]; const t = b.find(x => x.getBoundingClientRect().top > innerHeight - 160) || b[b.length - 1];
      t.scrollIntoView({ block: 'end' }); window.scrollBy(0, 40); });
    await page.waitForTimeout(500);
    await page.evaluate(() => { const b = [...document.querySelectorAll('.task [data-menu="owner"]')].filter(x => { const r = x.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }); b[b.length - 1].click(); }); await page.waitForTimeout(300);
    await inView('#layer .menu', 'owner menu near the bottom'); await snap('menu-bottom'); await page.keyboard.press('Escape');
    // the Details panel (due date) stays on screen
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(200);
    await page.click('.task [data-act="details"]:not([data-part])'); await page.click('[data-act="detailsPart"][data-v="due"]'); await inView('#layer .menu', 'details panel'); await snap('details-due');
    await page.click('[data-act="detailsPart"][data-v="notes"]'); await inView('#layer .menu', 'notes panel'); await snap('details-notes'); await page.keyboard.press('Escape');
    // windows: Deploy (with an error), a question, settings with switches; a message
    await page.evaluate(() => window.__dispo.A.openDeploy()); await page.waitForTimeout(300); await page.click('[data-act="deploy"]').catch(() => {}); await inView('#modal .modal', 'deploy window'); await snap('window-deploy');
    await page.evaluate(() => { const D = window.__dispo; D.S.modal = null; D.render(); D.A.openPrefs(); }); await page.waitForTimeout(800); await inView('#modal .modal', 'settings window'); await snap('window-settings');
    await page.evaluate(() => { const D = window.__dispo; D.S.modal = { kind: 'confirm', title: 'Delete This Note?', body: 'This note will be removed for everyone.', ok: 'Delete', danger: true }; D.render(); });
    await snap('window-confirm'); await page.evaluate(() => { const D = window.__dispo; D.S.modal = null; D.render(); });
    await page.evaluate(() => window.Glass && window.Glass.toast('Asset deployed: 100 Test Lane', { ms: 4000 })); await snap('message');
    // keyboard only: focus is always visible on buttons
    if (!phone) { await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { tag: e.tagName + '.' + e.className, ring: s.outlineStyle !== 'none' || s.boxShadow !== 'none' }; });
      if (!ring.ring) say(`${tag}: keyboard focus not visible on ${ring.tag}`); }
    // the SOP editor (the longest list of fields) and Help
    await page.evaluate(() => { const D = window.__dispo; D.S.tab = 'sop'; D.render(); }); await page.waitForTimeout(400); await wide('SOP');
    await page.click('[data-act="sopEdit"]').catch(() => {}); await page.waitForTimeout(400); await wide('SOP editor'); await snap('sop-edit');
    await page.evaluate(() => { const D = window.__dispo; D.S.sopEdit = null; D.S.tab = 'help'; D.render(); }); await page.waitForTimeout(300); await wide('help');
    await ctx.close();
  }
  await browser.close(); srv.close();
  // no browser-default controls left in the app's own markup
  const src = ['js/views.js', 'js/views2.js', 'js/sopview.js', 'js/help.js', 'js/app.js', 'js/ui.js', 'index.html'].map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]);
  for (const [f, s] of src) { for (const re of [/<select/g, /type="radio"/g, /\balert\(/g, /[^.\w]confirm\(/g, /\bprompt\(/g]) if (re.test(s)) say(`${f}: ${re}`); }
  console.log(`${problems.length} problems, ${errors.length} console errors`); errors.forEach(e => console.log('ERROR ' + e));
  process.exit(problems.length || errors.length ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
