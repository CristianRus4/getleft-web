#!/usr/bin/env node
// Writes the site's plans in the shapes Amply reads (docs/seo/amply/):
//   keywords.json  the keyword map, from docs/seo/keyword-map.csv (edit the CSV, not the JSON)
//   calendar.json  the content calendar, from i18n/publish-schedule.json: every English page and
//                  translation release dated CALENDAR_FROM or later
// Amply's website settings point at these two files and `amply websites plans sync` reads them from
// the code folder on the Mac (~/Developer/Webs/getleft-web); Amply re-reads them daily. The repo stays
// the source of truth. Part of build.mjs, so a calendar or map edit only needs the normal build.
//
//   node scripts/build-amply.mjs

import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, SITE_ORIGIN, SOURCE_LOCALE, pageUrl } from './lib/site.mjs';
import { SCHEDULE_FILE, SCHEDULED_DIR, loadSchedule } from './lib/publish.mjs';

const OUT_DIR = 'docs/seo/amply';
const MAP_FILE = 'docs/seo/keyword-map.csv';
// The calendar was first loaded into Amply on this day; earlier items were already live.
const CALENDAR_FROM = '2026-12-15';

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(v => v !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some(v => v !== '')) rows.push(row);
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

async function keywordRows() {
  const rows = parseCsv(await fs.readFile(path.join(ROOT, MAP_FILE), 'utf8'));
  const seen = new Set();
  return rows.map((r, i) => {
    const key = `${r.keyword.toLowerCase()}|${r.language}|${r.country ?? ''}`;
    if (!r.keyword) throw new Error(`${MAP_FILE} row ${i + 2}: no keyword`);
    if (seen.has(key)) throw new Error(`${MAP_FILE} row ${i + 2}: "${r.keyword}" (${r.language}) is listed twice`);
    seen.add(key);
    const out = { keyword: r.keyword.toLowerCase(), language: r.language || SOURCE_LOCALE, role: r.role || 'target' };
    if (r.country) out.country = r.country.toLowerCase();
    if (r.intent) out.intent = r.intent;
    if (r.topic) out.topic = r.topic;
    if (r.page) out.page = `${SITE_ORIGIN}${r.page === '/' ? '/' : r.page}`;
    if (r.note) out.note = r.note;
    return out;
  });
}

async function titleOf(page) {
  for (const file of [path.join(ROOT, SCHEDULED_DIR, page), path.join(ROOT, page)]) {
    if (!existsSync(file)) continue;
    const html = await fs.readFile(file, 'utf8');
    const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title>([\s\S]*?)<\/title>/i);
    if (m) return m[1].replace(/<[^>]+>/g, '').replace(/\s*\|\s*Left\s*$/, '').replace(/\s+/g, ' ').trim();
  }
  return page;
}

async function calendarItems() {
  const schedule = loadSchedule();
  const items = [];
  for (const [page, day] of Object.entries(schedule.pages ?? {})) {
    if (day < CALENDAR_FROM) continue;
    items.push({
      kind: 'write', title: await titleOf(page), day, url: pageUrl(page), language: SOURCE_LOCALE, state: 'ready',
      note: `Written and waiting in scheduled/ until its New Zealand date; the daily publish workflow puts it live (${SCHEDULE_FILE}).`,
    });
  }
  for (const [release, day] of Object.entries(schedule.releases ?? {})) {
    if (day < CALENDAR_FROM) continue;
    const [family, locale] = release.split('/');
    items.push({
      kind: 'translate', title: `${family} in ${locale}`, day, url: `${SITE_ORIGIN}/${locale}/${family === 'pages' ? '' : `${family}/`}`,
      language: locale, state: 'ready', note: `Translation release ${release}; goes live by itself on its date (${SCHEDULE_FILE}).`,
    });
  }
  return items.sort((a, b) => a.day.localeCompare(b.day) || a.url.localeCompare(b.url));
}

async function write(name, data) {
  await fs.mkdir(path.join(ROOT, OUT_DIR), { recursive: true });
  await fs.writeFile(path.join(ROOT, OUT_DIR, name), `${JSON.stringify(data, null, 1)}\n`);
}

const keywords = await keywordRows();
const calendar = await calendarItems();
await write('keywords.json', { rows: keywords });
await write('calendar.json', calendar);
console.log(`[amply] keyword map ${keywords.length} rows, calendar ${calendar.length} items${calendar.length ? ` (${calendar[0].day} to ${calendar.at(-1).day})` : ''}.`);
