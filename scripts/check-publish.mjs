#!/usr/bin/env node
// Checks for drip publishing (scripts/lib/publish.mjs, i18n/publish-schedule.json).
//
//   node scripts/check-publish.mjs              schedule checks on the built tree (part of build.mjs)
//   node scripts/check-publish.mjs --selftest   also builds a throwaway copy of the repo on three
//                                               fixture dates and checks what is live on each,
//                                               including the blog list cards (build-blog-list.mjs)
//
// Fails on:
//   - a malformed schedule: bad dates, unknown family or locale, odd page paths
//   - more than three locales releasing on the same future day, or two future English pages on the same day
//     (policy: up to three languages and one English page per day; owner, 2026-10-24)
//   - a future page missing from scheduled/, or already at its live path
//   - any live page, sitemap.xml or llms.txt linking to a page that is still scheduled, unless
//     the link is marked with data-queued (lib/queued.mjs): then the page shows a fallback and
//     the build switches the link on from the page's date
//   - a data-queued marker in another shape, or whose target is live (the build should have
//     switched it on) or is neither a page nor scheduled; a marker left in a locale copy
//   - a Related list entry (data-manual, lib/related.mjs) that is neither a page nor scheduled
//   - a locale copy or sitemap URL for a family/locale whose release has not come

import { promises as fs, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, SITE_ORIGIN, ALL_LOCALES, SOURCE_LOCALE, FAMILIES, listFamilyPages, pageToUrlPath, pageUrl, isIndexedLocale } from './lib/site.mjs';
import { SCHEDULE_FILE, SCHEDULED_DIR, CALENDAR_FILE, buildDate, isDate, isReleased, isTranslationHeld, loadSchedule, pendingPages, scheduledFiles } from './lib/publish.mjs';
import { englishPages } from './site-inject.mjs';
import { BLOG_INDEX, listedSlugs, addCards } from './build-blog-list.mjs';
import { hashValue } from './lib/annotate.mjs';
import { QUEUED_A_RE, QUEUED_SPAN_RE, QUEUED_ANY_RE, cleanPath } from './lib/queued.mjs';

const errors = [];
const warnings = [];
const fail = msg => errors.push(msg);

const TARGET_CODES = new Set(ALL_LOCALES.map(l => l.code).filter(c => c !== SOURCE_LOCALE));
const HASH_FAMILIES = new Map(FAMILIES.filter(f => f.mode === 'hash').map(f => [f.id, f]));

function checkShape(raw) {
  for (const k of Object.keys(raw)) {
    if (k !== 'pages' && k !== 'releases' && k !== 'translationHold' && !k.startsWith('_')) fail(`${SCHEDULE_FILE}: unknown key "${k}" (use "pages", "releases" and "translationHold")`);
  }
  if (raw.translationHold !== undefined) {
    const h = raw.translationHold;
    if (!h || !isDate(h.from) || !isDate(h.until) || h.until <= h.from) fail(`${SCHEDULE_FILE}: translationHold must be { "from": "YYYY-MM-DD", "until": "YYYY-MM-DD" } with until after from`);
  }
  for (const [key, d] of Object.entries(raw.releases || {})) {
    const [family, loc, extra] = key.split('/');
    if (extra !== undefined || !HASH_FAMILIES.has(family)) fail(`${SCHEDULE_FILE}: release "${key}" must be <family>/<locale> with family ${[...HASH_FAMILIES.keys()].join(', ')}`);
    else if (!TARGET_CODES.has(loc)) fail(`${SCHEDULE_FILE}: release "${key}" names unknown locale "${loc}"`);
    if (!isDate(d)) fail(`${SCHEDULE_FILE}: release "${key}" date "${d}" is not YYYY-MM-DD`);
  }
  for (const [page, d] of Object.entries(raw.pages || {})) {
    if (!/^[a-z0-9][a-z0-9._/-]*\.html$/.test(page) || page.includes('..') || page.startsWith(`${SCHEDULED_DIR}/`)) {
      fail(`${SCHEDULE_FILE}: page "${page}" must be the live path relative to the repo root, e.g. blog/new-article.html`);
    }
    if (!isDate(d)) fail(`${SCHEDULE_FILE}: page "${page}" date "${d}" is not YYYY-MM-DD`);
  }
}

function checkOnePerDay(entries, what, date) {
  const byDay = new Map();
  for (const [k, d] of entries) if (d > date) byDay.set(d, [...(byDay.get(d) || []), k]);
  for (const [d, ks] of byDay) if (ks.length > 1) fail(`${SCHEDULE_FILE}: ${ks.length} ${what} on ${d} (${ks.join(', ')}); the policy allows one per day`);
}

function checkReleaseLocalesPerDay(entries, date, max = 3) {
  const byDay = new Map();
  for (const [k, d] of entries) if (d > date) byDay.set(d, new Set([...(byDay.get(d) || []), k.split('/')[1]]));
  for (const [d, locs] of byDay) if (locs.size > max) fail(`${SCHEDULE_FILE}: ${locs.size} locales release on ${d} (${[...locs].join(', ')}); the policy allows ${max} per day`);
}

// '/blog/x', '/blog/x.html', 'https://getleft.app/blog/x?y#z' → '/blog/x'
function normalizeHref(href) {
  if (href.startsWith(SITE_ORIGIN + '/')) href = href.slice(SITE_ORIGIN.length);
  if (!href.startsWith('/')) return null;
  return href.replace(/[?#].*$/, '').replace(/\.html$/, '').replace(/\/index$/, '/');
}

async function liveFiles() {
  const files = await englishPages();
  for (const loc of TARGET_CODES) {
    const walk = async rel => {
      for (const e of await fs.readdir(path.join(ROOT, rel), { withFileTypes: true })) {
        const r = `${rel}/${e.name}`;
        if (e.isDirectory()) await walk(r);
        else if (e.name.endsWith('.html')) files.push(r);
      }
    };
    if (existsSync(path.join(ROOT, loc))) await walk(loc);
  }
  return files;
}

async function checkTree(date) {
  const raw = existsSync(path.join(ROOT, SCHEDULE_FILE)) ? JSON.parse(await fs.readFile(path.join(ROOT, SCHEDULE_FILE), 'utf8')) : {};
  checkShape(raw);
  const { pages, releases } = loadSchedule();
  checkReleaseLocalesPerDay(Object.entries(releases), date);
  checkOnePerDay(Object.entries(pages), 'English pages', date);

  const pending = pendingPages(date);
  for (const page of pending) {
    if (!existsSync(path.join(ROOT, SCHEDULED_DIR, page))) fail(`${page} is scheduled for ${pages[page]} but ${SCHEDULED_DIR}/${page} does not exist`);
    if (existsSync(path.join(ROOT, page))) fail(`${page} is scheduled for ${pages[page]} but is already live at ${page}; move it to ${SCHEDULED_DIR}/${page}`);
  }
  // Due but still in scheduled/: this is the normal state on a publish day before the build runs
  // (the build moves the file live and switches its data-queued links on).
  const dueUnmoved = Object.entries(pages)
    .filter(([page, d]) => d <= date && !existsSync(path.join(ROOT, page)) && existsSync(path.join(ROOT, SCHEDULED_DIR, page)))
    .map(([page]) => page);
  for (const [page, d] of Object.entries(pages)) {
    if (d > date || existsSync(path.join(ROOT, page))) continue;
    if (dueUnmoved.includes(page)) warnings.push(`${page} is due (${d}) and still in ${SCHEDULED_DIR}/; the next build publishes it`);
    else warnings.push(`${page} was due on ${d} but exists neither live nor in ${SCHEDULED_DIR}/`);
  }
  for (const f of scheduledFiles()) if (!(f in pages)) warnings.push(`${SCHEDULED_DIR}/${f} has no date in ${SCHEDULE_FILE}; it stays unpublished`);

  // Nothing live may link to a page that is still scheduled.
  if (pending.length) {
    const target = new Map(pending.map(p => [`/${pageToUrlPath(p)}`, p]));
    const sources = [...await liveFiles(), 'sitemap.xml', 'llms.txt'].filter(f => existsSync(path.join(ROOT, f)));
    for (const file of sources) {
      const text = await fs.readFile(path.join(ROOT, file), 'utf8');
      const hrefs = [...text.matchAll(/(?:href|src)="([^"]+)"/g), ...text.matchAll(/<loc>([^<]+)<\/loc>/g), ...text.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1]);
      for (const href of hrefs) {
        const p = target.get(normalizeHref(href));
        if (p) fail(`${file} links to ${href}, which is scheduled for ${pages[p]}; remove the link until then (or link it on that day)`);
      }
    }
  }

  // Links to queued pages (lib/queued.mjs) and Related list entries (lib/related.mjs).
  {
    const pendingPaths = new Set([...pending, ...dueUnmoved].map(p => `/${pageToUrlPath(p)}`));
    const scheduledPaths = new Set(Object.keys(pages).map(p => `/${pageToUrlPath(p)}`));
    const english = new Set(await englishPages());
    const isPage = p => existsSync(path.join(ROOT, p === '/' ? 'index.html' : p.endsWith('/') ? `${p.slice(1)}index.html` : `${p.slice(1)}.html`));
    for (const file of await liveFiles()) {
      const text = await fs.readFile(path.join(ROOT, file), 'utf8');
      if (!text.includes('data-queued') && !text.includes('data-manual')) continue;
      const any = [...text.matchAll(QUEUED_ANY_RE)].map(m => m[1]);
      if (any.length && !english.has(file)) { fail(`${file} still has a data-queued marker; locale copies render the fallback`); continue; }
      const shaped = [...text.matchAll(QUEUED_A_RE)].map(m => m[2]).concat([...text.matchAll(QUEUED_SPAN_RE)].map(m => m[1]));
      if (shaped.length !== any.length) fail(`${file}: a data-queued marker has another shape; write <a href="/live" data-queued="/queued"> or <span data-queued="/queued">words</span>`);
      for (const target of shaped.map(cleanPath)) {
        if (pendingPaths.has(target)) continue;
        if (isPage(target)) fail(`${file}: data-queued="${target}" is live; the build should have switched the link on`);
        else fail(`${file}: data-queued="${target}" is not a page or a scheduled page`);
      }
      for (const m of text.matchAll(/\sdata-manual="([^"]*)"/g)) {
        for (const entry of m[1].split(/\s+/).filter(Boolean)) {
          if (!isPage(entry) && !scheduledPaths.has(entry)) fail(`${file}: Related list entry ${entry} is not a page or a scheduled page`);
        }
      }
    }
  }

  const sitemap0 = await fs.readFile(path.join(ROOT, 'sitemap.xml'), 'utf8');
  // Pages under translationHold: English only, no locale copies, no locale sitemap entries.
  for (const page of Object.keys(loadSchedule().pages)) {
    if (!isTranslationHeld(page, date)) continue;
    for (const loc of TARGET_CODES) {
      if (existsSync(path.join(ROOT, loc, page))) fail(`${loc}/${page} exists but ${page} is under translationHold`);
      if (sitemap0.includes(`${pageUrl(page, loc)}<`)) fail(`sitemap.xml lists ${pageUrl(page, loc)} but ${page} is under translationHold`);
    }
  }

  // Held family/locales: no copies, no sitemap entries.
  const sitemap = await fs.readFile(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const f of HASH_FAMILIES.values()) {
    const fp = await listFamilyPages(f);
    for (const loc of TARGET_CODES) {
      if (isReleased(f.id, loc, date)) continue;
      for (const page of fp) {
        if (existsSync(path.join(ROOT, loc, page))) fail(`${loc}/${page} exists but ${f.id}/${loc} is not released`);
        if (sitemap.includes(`${pageUrl(page, loc)}<`) || sitemap.includes(`href="${pageUrl(page, loc)}"`)) fail(`sitemap.xml lists ${pageUrl(page, loc)} but ${f.id}/${loc} is not released`);
      }
    }
  }
}

// ─── self-test on a throwaway copy ───

async function selftest() {
  const real = loadSchedule();
  const today = buildDate();
  // Fixture: the live wildcard-family release with the most copies, and a new page in that family
  // that is a copy of one of its translated pages (so its translation exists the moment it is promoted).
  let best = null;
  for (const [key, d] of Object.entries(real.releases)) {
    const [family, loc] = key.split('/');
    const f = HASH_FAMILIES.get(family);
    // Only indexed locales: the checks below expect the copies in the sitemap and hreflang.
    if (!f || d > today || !f.pages.some(p => p.includes('*')) || !isIndexedLocale(loc)) continue;
    const copies = (await listFamilyPages(f)).filter(p => existsSync(path.join(ROOT, loc, p)) && !p.endsWith('/index.html'));
    if (!best || copies.length > best.copies.length) best = { key, f, loc, copies };
  }
  if (!best || !best.copies.length) throw new Error('selftest needs a released blog or tools locale with at least one copy');
  const { key: relKey, f: family, loc, copies } = best;
  const dir = path.posix.dirname(family.pages.find(p => p.includes('*')));
  const fixturePage = `${dir}/zz-publish-fixture.html`;
  const D0 = '2099-06-01', D1 = '2099-06-02', D2 = '2099-06-03'; // release on D1, new page on D2

  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'left-publish-'));
  const skip = new Set(['.git', 'node_modules', '.wrangler', 'images', 'fonts', 'templates-photos', ...TARGET_CODES]);
  await fs.cp(ROOT, tmp, { recursive: true, filter: src => !skip.has(path.relative(ROOT, src).split(path.sep)[0]) });
  console.log(`[check-publish] selftest in ${tmp}: release ${relKey} on ${D1}, new page ${fixturePage} on ${D2}`);

  const schedule = { pages: { ...real.pages, [fixturePage]: D2 }, releases: { ...real.releases, [relKey]: D1 } };
  await fs.writeFile(path.join(tmp, SCHEDULE_FILE), JSON.stringify(schedule, null, 2) + '\n');
  await fs.mkdir(path.join(tmp, SCHEDULED_DIR, dir), { recursive: true });
  await fs.copyFile(path.join(ROOT, copies[0]), path.join(tmp, SCHEDULED_DIR, fixturePage));
  // Hash catalogs are keyed by page slug: give the fixture the source page's translation.
  const slugOf = p => p.slice(dir.length + 1).replace(/\.html$/, '');
  const catFile = path.join(tmp, family.catalogDir, `${loc}.json`);
  const cat = JSON.parse(await fs.readFile(catFile, 'utf8'));
  cat[family.id][slugOf(fixturePage)] = cat[family.id][slugOf(copies[0])];
  await fs.writeFile(catFile, JSON.stringify(cat, null, 2) + '\n');
  // Blog list fixtures: a live English-only post (no translation) and a live noindexed post.
  const blogList = dir === 'blog';
  const englishOnly = `${dir}/zz-english-only.html`;
  const noindexPage = `${dir}/zz-noindex.html`;
  if (blogList) {
    const src = await fs.readFile(path.join(ROOT, copies[0]), 'utf8');
    await fs.writeFile(path.join(tmp, englishOnly), src);
    const robots = '<meta name="robots" content="noindex,follow" />';
    await fs.writeFile(path.join(tmp, noindexPage), /<meta\s+name="robots"[^>]*>/i.test(src)
      ? src.replace(/<meta\s+name="robots"[^>]*>/i, robots)
      : src.replace(/<head>/i, `<head>\n  ${robots}`));
  }

  const T = rel => path.join(tmp, rel);
  const read = rel => fs.readFile(T(rel), 'utf8');
  const results = [];
  const expect = (ok, msg) => results.push([ok, msg]);
  const run = (script, date) => {
    try {
      const out = execFileSync('node', script, { cwd: tmp, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, BUILD_DATE: date, LEFT_SKIP_I18N_GATE: '1' } });
      return { ok: true, out };
    } catch (err) {
      return { ok: false, out: `${err.stdout || ''}${err.stderr || ''}` };
    }
  };
  const build = date => {
    const r = run(['scripts/build.mjs'], date);
    expect(r.ok, `${date}: build passes`);
    if (!r.ok) console.error(r.out.split('\n').slice(-25).join('\n'));
    return r;
  };
  const allFamilyPages = async () => (await fs.readdir(T(dir))).filter(e => e.endsWith('.html')).map(e => `${dir}/${e}`);
  const familyCopies = async () => (await allFamilyPages()).filter(p => existsSync(T(`${loc}/${p}`)));

  // D0: release and page both held. Pages with date-driven English (season countdowns) can lose
  // translation coverage in 2099, so D1 must publish what the build reports ready, not today's count.
  const d0 = build(D0);
  const readyRe = new RegExp(`Held until scheduled \\(${D0}\\):[^\\n]*\\b${relKey} (\\d+)`);
  const ready = Number(d0.out.match(readyRe)?.[1] ?? 0);
  expect(ready > 0 && ready >= copies.length - 10, `${D0}: ${ready} ${loc}/${dir}/ copies ready and held (${copies.length} live today)`);
  let sitemap = await read('sitemap.xml');
  expect((await familyCopies()).length === 0, `${D0}: no ${loc}/${dir}/ copies before the release`);
  expect(!sitemap.includes(`${SITE_ORIGIN}/${loc}/${dir}/`), `${D0}: sitemap has no ${loc}/${dir}/ URL or hreflang`);
  let leaks = 0;
  for (const p of copies) if ((await read(p)).includes(`href="${pageUrl(p, loc)}"`)) leaks++;
  expect(leaks === 0, `${D0}: English ${dir} pages carry no hreflang or link to ${loc}`);
  expect(existsSync(T(`${loc}/index.html`)), `${D0}: the site family (${loc}/index.html) is never held`);
  expect(existsSync(T(`${SCHEDULED_DIR}/${fixturePage}`)) && !existsSync(T(fixturePage)), `${D0}: ${fixturePage} waits in ${SCHEDULED_DIR}/`);
  expect(!sitemap.includes(pageUrl(fixturePage)), `${D0}: ${fixturePage} is not in the sitemap`);
  const slug = p => p.slice(dir.length + 1).replace(/\.html$/, '');
  if (blogList) {
    const listed = listedSlugs(await read(BLOG_INDEX));
    expect(listed.has(slug(englishOnly)), `${D0}: the live post ${englishOnly} gets a blog list card`);
    expect(!listed.has(slug(fixturePage)), `${D0}: the scheduled ${fixturePage} has no card`);
    expect(!listed.has(slug(noindexPage)), `${D0}: the noindexed ${noindexPage} has no card`);
  }
  expect((await read(CALENDAR_FILE)).includes(`| ${D1} | \`${relKey}\``) && /\| scheduled \|/.test(await read(CALENDAR_FILE)), `${D0}: calendar lists the release as scheduled`);

  // A live page linking to the scheduled page fails the schedule check.
  const host = copies[1] || copies[0];
  const hostHtml = await read(host);
  await fs.writeFile(T(host), hostHtml.replace('</body>', `<a href="/${pageToUrlPath(fixturePage)}">soon</a>\n</body>`));
  const linked = run(['scripts/check-publish.mjs'], D0);
  expect(!linked.ok && linked.out.includes(`${host} links to /${pageToUrlPath(fixturePage)}`), `${D0}: a link from ${host} to the scheduled page fails the check`);
  await fs.writeFile(T(host), hostHtml);

  // Marked links to the scheduled page pass, show their fallback until its date, then switch on.
  const fixturePath = `/${pageToUrlPath(fixturePage)}`;
  const badShape = hostHtml.replace('</body>', `<p><a data-queued="${fixturePath}" href="/">soon</a></p>\n</body>`);
  await fs.writeFile(T(host), badShape);
  const shapeRun = run(['scripts/check-publish.mjs'], D0);
  expect(!shapeRun.ok && shapeRun.out.includes('has another shape'), `${D0}: a data-queued marker in another shape fails the check`);
  const marked = `<p>Read <a href="/" data-queued="${fixturePath}">the new page</a> or <span data-queued="${fixturePath}">this one</span>.</p>`;
  const finalUnit = `Read <a href="${fixturePath}">the new page</a> or <a href="${fixturePath}">this one</a>.`;
  await fs.writeFile(T(host), hostHtml.replace('</body>', `${marked}\n</body>`));
  const markedRun = run(['scripts/check-publish.mjs'], D0);
  expect(markedRun.ok, `${D0}: links to the scheduled page marked with data-queued pass the check`);

  // D1: release live, page still held, so no translation of it either.
  build(D1);
  {
    const en = await read(host);
    const loc1 = existsSync(T(`${loc}/${host}`)) ? await read(`${loc}/${host}`) : '';
    expect(en.includes(marked), `${D1}: the English page keeps the marked links and shows the fallback`);
    expect(loc1 && !loc1.includes('data-queued') && !loc1.includes(`${fixturePath}"`) && loc1.includes(`href="/${loc}/">the new page</a>`) && loc1.includes('this one'),
      `${D1}: the ${loc} copy renders the fallback link and the plain words`);
    const enCat = await read(`i18n/${family.id}/en.json`);
    expect(enCat.includes(JSON.stringify(finalUnit)), `${D1}: the unit is extracted in its final form, so its key survives the switch`);
  }
  sitemap = await read('sitemap.xml');
  const live = await familyCopies();
  expect(live.length >= ready, `${D1}: ${live.length} ${loc}/${dir}/ copies published (${ready} ready)`);
  let bad = [];
  for (const p of live) {
    const html = await read(`${loc}/${p}`);
    const en = await read(p);
    const noindex = s => /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(s);
    if (noindex(html) !== noindex(en)) bad.push(`${p}: robots differs from English`);
    else if (!noindex(html) && !sitemap.includes(`<loc>${pageUrl(p, loc)}</loc>`)) bad.push(`${p}: not in sitemap`);
    else if (!html.includes(`<link rel="canonical" href="${pageUrl(p, loc)}" />`)) bad.push(`${p}: canonical`);
    else if (!en.includes(`hreflang="${ALL_LOCALES.find(l => l.code === loc).hreflang[0]}" href="${pageUrl(p, loc)}"`)) bad.push(`${p}: English hreflang`);
  }
  expect(bad.length === 0, `${D1}: every ${loc}/${dir}/ copy is indexable, in the sitemap and in hreflang${bad.length ? `: ${bad.slice(0, 3).join('; ')}` : ''}`);
  expect(!existsSync(T(fixturePage)) && !existsSync(T(`${loc}/${fixturePage}`)), `${D1}: the new page and its translation stay held`);

  // D2 before the build: the page is due but still in scheduled/. The daily Action runs this check
  // before its build moves the page, so marked links to it must pass here (failed on 13 Nov 2026).
  const dueRun = run(['scripts/check-publish.mjs'], D2);
  expect(dueRun.ok, `${D2}: before the build, marked links to the page due today pass the check`);
  if (!dueRun.ok) console.error(dueRun.out.split('\n').slice(-5).join('\n'));

  // D2: page promoted, normalised, translated in the same build.
  build(D2);
  sitemap = await read('sitemap.xml');
  expect(existsSync(T(fixturePage)) && !existsSync(T(`${SCHEDULED_DIR}/${fixturePage}`)), `${D2}: ${fixturePage} moved into place`);
  const fx = existsSync(T(fixturePage)) ? await read(fixturePage) : '';
  expect(fx.includes(`<link rel="canonical" href="${pageUrl(fixturePage)}" />`) && sitemap.includes(`<loc>${pageUrl(fixturePage)}</loc>`), `${D2}: ${fixturePage} has its own canonical and is in the sitemap`);
  expect(existsSync(T(`${loc}/${fixturePage}`)) && sitemap.includes(`<loc>${pageUrl(fixturePage, loc)}</loc>`), `${D2}: its ${loc} copy is published with it`);
  expect((await read(`i18n/${family.id}/en.json`)).includes(`"${slugOf(fixturePage)}"`), `${D2}: the build extracts its English for translation`);
  expect(!/\| scheduled \|/.test(await read(CALENDAR_FILE)), `${D2}: calendar shows both items live`);
  {
    const en = await read(host);
    expect(en.includes(`<p>${finalUnit}</p>`) && !en.includes('data-queued'), `${D2}: the marked links are plain links to the new page`);
    expect((await read(`i18n/${family.id}/en.json`)).includes(JSON.stringify(finalUnit)), `${D2}: the unit keeps the same key and text`);
    const loc2 = existsSync(T(`${loc}/${host}`)) ? await read(`${loc}/${host}`) : '';
    expect(loc2.includes(`href="/${loc}${fixturePath}">the new page</a>`), `${D2}: the ${loc} copy links to the new page's ${loc} copy`);
  }
  if (blogList) await checkBlogList({ T, read, run, expect, dir, loc, D2, fixturePage, englishOnly, noindexPage, slug });

  for (const [ok, msg] of results) console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
  const failed = results.filter(([ok]) => !ok).length;
  if (failed) {
    console.error(`[check-publish] selftest FAILED (${failed}); copy kept at ${tmp}`);
    process.exit(1);
  }
  await fs.rm(tmp, { recursive: true, force: true });
  console.log(`[check-publish] selftest passed (${results.length} checks).`);
}

// Blog list on D2: the promoted post's card is added once, at the top; a second run adds nothing;
// the locale list shows a card only for a post that has a copy in that locale and whose card
// text is translated.
async function checkBlogList({ T, read, run, expect, dir, loc, D2, fixturePage, englishOnly, noindexPage, slug }) {
  const cardsOf = html => [...html.matchAll(/<a\b[^>]*\bclass="blog-card"[^>]*>[\s\S]*?<\/a>/g)].map(m => m[0]);
  const index = await read(BLOG_INDEX);
  const hrefs = cardsOf(index).map(c => (c.match(/\shref="([^"]*)"/) || [])[1]);
  const fixtureHref = `/${dir}/${slug(fixturePage)}`;
  expect(hrefs.filter(h => h === fixtureHref).length === 1, `${D2}: ${fixturePage} has exactly one card`);
  expect(hrefs[0] === fixtureHref, `${D2}: its card is first, above older cards`);
  expect(!listedSlugs(index).has(slug(noindexPage)), `${D2}: the noindexed post still has no card`);
  const again = run(['scripts/build-blog-list.mjs'], D2);
  expect(again.ok && (await read(BLOG_INDEX)) === index, `${D2}: running the blog list step again changes nothing`);

  const ordered = addCards('<section class="container blog-grid">\n\n  </section>', [
    { slug: 'older', title: 'Older', description: 'd', minutes: 1, date: '2099-01-01' },
    { slug: 'newer', title: 'Newer', description: 'd', minutes: 1, date: '2099-02-01' },
  ]);
  expect(ordered.indexOf('/blog/newer') < ordered.indexOf('/blog/older'), 'new cards are ordered by release date, newest first');

  // Locale list before the fixture card is translated: every card links to a copy in that locale.
  const fixtureCard = cardsOf(index).find(c => c.includes(`href="${fixtureHref}"`)) || '';
  const inner = cls => (fixtureCard.match(new RegExp(`class="${cls}">([\\s\\S]*?)</div>`)) || [])[1] || '';
  const alt = (fixtureCard.match(/\salt="([^"]*)"/) || [])[1] || '';
  const units = {
    [`t${hashValue(inner('blog-title'))}`]: inner('blog-title'),
    [`t${hashValue(inner('blog-excerpt'))}`]: inner('blog-excerpt'),
    [`t${hashValue(inner('blog-meta'))}`]: inner('blog-meta'),
    [`a${hashValue(alt.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&'))}`]: alt,
  };
  const locIndex = `${loc}/${BLOG_INDEX}`;
  const foreign = html => cardsOf(html).filter(c => !new RegExp(`\\shref="/${loc}/`).test(c));
  let locHtml = await read(locIndex);
  expect(foreign(locHtml).length === 0, `${D2}: every card on ${locIndex} links to a ${loc} copy`);
  expect(!locHtml.includes(slug(englishOnly)), `${D2}: ${locIndex} has no card for the English-only ${englishOnly}`);
  const catFile = T(`i18n/${dir}/${loc}.json`);
  const cat = JSON.parse(await fs.readFile(catFile, 'utf8'));
  const hasAll = Object.keys(units).every(k => cat[dir].index?.[k]);
  if (!hasAll) expect(!locHtml.includes(`/${loc}${fixtureHref}"`), `${D2}: ${locIndex} has no card for ${fixturePage} while its card text is untranslated`);

  // Translate the fixture card (its text equals the English-only post's card): the translated
  // post is listed, the English-only one still is not.
  cat[dir].index = { ...cat[dir].index };
  for (const [k, v] of Object.entries(units)) cat[dir].index[k] = `[${loc}] ${v}`;
  await fs.writeFile(catFile, JSON.stringify(cat, null, 2) + '\n');
  const rebuilt = run(['scripts/build-i18n.mjs', '--allow-missing'], D2);
  locHtml = await read(locIndex);
  expect(rebuilt.ok && locHtml.includes(`href="/${loc}${fixtureHref}"`) && locHtml.includes(`[${loc}] ${inner('blog-title')}`), `${D2}: once translated, ${locIndex} lists ${fixturePage} in ${loc}`);
  expect(!locHtml.includes(slug(englishOnly)) && foreign(locHtml).length === 0, `${D2}: ${locIndex} still has no English-only card`);
}

async function main() {
  const date = buildDate();
  await checkTree(date);
  for (const w of warnings) console.warn(`  warning: ${w}`);
  if (errors.length) {
    console.error(`[check-publish] FAILED with ${errors.length} problem(s):`);
    for (const e of errors.slice(0, 40)) console.error(`  ${e}`);
    process.exit(1);
  }
  const { pages, releases } = loadSchedule();
  console.log(`[check-publish] OK (${date}): ${Object.values(releases).filter(d => d <= date).length} releases live, ${Object.values(releases).filter(d => d > date).length} scheduled; ${pendingPages(date).length} of ${Object.keys(pages).length} English pages waiting.`);
  if (process.argv.includes('--selftest')) await selftest();
}

main().catch(err => { console.error(`[check-publish] ${err.stack || err.message}`); process.exit(1); });
