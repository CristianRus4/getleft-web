#!/usr/bin/env node
// Normalises every English page in place before the locale build copies them:
// clean URLs, canonical/og:url, primary nav and footer links, robots meta,
// analytics + consent partials, App Store campaign links, Smart App Banner and
// the content-type meta. Idempotent: managed blocks sit between marker comments.

import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, SITE_ORIGIN, FAMILIES, listFamilyPages, pageToUrlPath, readJson } from './lib/site.mjs';
import { buildDate, pendingPages } from './lib/publish.mjs';
import { resolveQueuedLinks } from './lib/queued.mjs';

// Pages that must never be indexed. Mood and the Apple Watch app are not shipped yet
// (Apple Watch is planned, Mood is hidden in production builds); restore them when they ship.
const NOINDEX = new Set([
  'terms.html',
  'download.html',
  'promo.html',
  '404.html',
  'invite/index.html',
  'public/invite/index.html',
  'todoist/oauth/callback-fallback.html',
  'support/mood-tracker-in-left.html',
  'support/world-mood-globe.html',
  'support/apple-watch-app.html',
  // Replaced by Boards (support/board-shortcut.html); kept for people who still use the wallpaper tool.
  'support/wallpaper-shortcut.html',
  'blog/left-apple-watch-app.html',
]);

// Pages that load the site chrome but must not carry analytics (invite codes,
// OAuth parameters) or campaign rewriting.
const NO_ANALYTICS = new Set([
  'invite/index.html',
  'public/invite/index.html',
  'todoist/oauth/callback-fallback.html',
  'friends',
]);

// scheduled/ holds English pages that are not published yet (scripts/lib/publish.mjs).
const SKIP_DIRS = new Set(['scheduled', 'partials', 'templates-photos', 'node_modules', 'scripts', 'docs', 'i18n', 'functions', 'images', 'fonts', 'favicon', 'left-icon', '.well-known', '.git', '.claude']);

export async function englishPages() {
  const registry = await readJson('i18n/locales.json');
  const localeDirs = new Set(registry.locales.map(l => l.code));
  const out = [];
  async function walk(dir) {
    const entries = await fs.readdir(path.join(ROOT, dir), { withFileTypes: true });
    for (const e of entries) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (!dir && (localeDirs.has(e.name) || SKIP_DIRS.has(e.name) || e.name.startsWith('.'))) continue;
        await walk(rel);
      } else if (e.name.endsWith('.html')) {
        out.push(rel);
      }
    }
  }
  await walk('');
  return out.sort();
}

export function familyOf(page, familyPages) {
  for (const [id, pages] of familyPages) if (pages.has(page)) return id;
  return null;
}

export function contentType(page) {
  if (page === 'index.html') return 'home';
  if (page.startsWith('blog/')) return 'blog';
  if (page.startsWith('tools/')) return 'tool';
  if (page === 'support.html' || page.startsWith('support/')) return 'support';
  if (page === 'privacy.html' || page === 'terms.html') return 'legal';
  if (page === 'press.html') return 'press';
  if (page === 'contact.html') return 'contact';
  if (page === 'web.html') return 'webapp';
  return 'landing';
}

function cleanInternalLinks(html, page) {
  // Absolute .html links → clean URLs (Cloudflare 308s them anyway).
  html = html.replace(/(href)="(\/[^"#?]*?)(?:index\.html|\.html)([?#][^"]*)?"/g, (full, attr, p, qs = '') => {
    if (/^\/(invite|public|todoist|\.well-known)\//.test(p + '/')) return full;
    return `${attr}="${p}${qs}"`;
  });
  // Relative sibling links inside support/ and blog/ (e.g. href="fasting-in-left.html").
  const dir = path.posix.dirname(page);
  if (dir !== '.') {
    html = html.replace(/href="([a-z0-9][a-z0-9-]*)\.html([?#][^"]*)?"/g, (full, slug, qs = '') => `href="/${dir}/${slug}${qs}"`);
  }
  return html;
}

function setCanonical(html, page) {
  if (page === 'friends') return html; // deliberate cross-host canonical to go.getleft.app
  if (!/<link\s+rel="canonical"/i.test(html)) return html;
  const url = `${SITE_ORIGIN}/${pageToUrlPath(page)}`;
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${url}" />`);
  html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${url}" />`);
  return html;
}

function setRobots(html, page) {
  if (!NOINDEX.has(page)) return html;
  const tag = '<meta name="robots" content="noindex,follow" />';
  if (/<meta\s+name="robots"[^>]*>/i.test(html)) return html.replace(/<meta\s+name="robots"[^>]*>/i, tag);
  return html.replace(/(<meta\s+charset[^>]*>)/i, `$1\n  ${tag}`);
}

function upsertBlock(html, name, payload, anchor, where = 'after') {
  const start = `<!-- left:${name}:start -->`;
  const end = `<!-- left:${name}:end -->`;
  const block = `${start}\n${payload}\n${end}`;
  const s = html.indexOf(start);
  const e = html.indexOf(end);
  if (s !== -1 && e !== -1) return html.slice(0, s) + block + html.slice(e + end.length);
  const m = anchor.exec(html);
  if (!m) return html;
  const pos = where === 'before' ? m.index : m.index + m[0].length;
  return html.slice(0, pos) + (where === 'before' ? `${block}\n` : `\n${block}`) + html.slice(pos);
}

function removeBlock(html, name) {
  const start = `<!-- left:${name}:start -->`;
  const end = `<!-- left:${name}:end -->`;
  const s = html.indexOf(start);
  const e = html.indexOf(end);
  if (s === -1 || e === -1) return html;
  return html.slice(0, s).replace(/[ \t]*\n?$/, '') + html.slice(e + end.length).replace(/^\n/, '');
}

function primaryNav(page) {
  const features = page === 'index.html' ? '#features' : '/#features';
  return [
    `          <a href="${features}" class="nav-link" data-i18n="common.nav.features">Features</a>`,
    `          <a href="/tools/" class="nav-link" data-i18n="common.nav.tools">Tools</a>`,
    `          <a href="/blog/" class="nav-link" data-i18n="common.nav.blog">Blog</a>`,
  ].join('\n');
}

function setPrimaryNav(html, page) {
  // Replace the contents of the first .nav-links container with the managed link set.
  return html.replace(/(<div\s+class="nav-links"[^>]*>)([\s\S]*?)(<\/div>)/i, (full, open, inner, close) => {
    const body = `<!-- left:nav:start -->\n${primaryNav(page)}\n          <!-- left:nav:end -->`;
    return `${open}\n          ${body}\n        ${close}`;
  });
}

function setFooterExtras(html) {
  if (!/<nav\s+class="footer-links"/i.test(html)) return html;
  const links = [
    '<a href="/blog/" data-i18n="common.footer.blog">Blog</a>',
    '<a href="#" data-consent-open data-i18n="common.footer.cookie_settings">Cookie settings</a>',
  ].join('\n          ');
  html = removeBlock(html, 'footer-extra');
  return html.replace(/(<nav\s+class="footer-links"[^>]*>[\s\S]*?)(\s*(?:<!-- i18n:switcher:start -->|<\/nav>))/i,
    (full, before, tail) => `${before}\n          <!-- left:footer-extra:start -->\n          ${links}\n          <!-- left:footer-extra:end -->${tail}`);
}

// Links to the other Cntxt Labs apps: one "Other apps" item in the footer links that opens a list,
// built like the language switcher beside it. "Cntxt Labs" itself is the link in the footer tagline.
// translate="no": app names are never translated, and the block stays out of the translation
// catalogues. The item's label is set from the page's language by the script below.
const CNTXT_APPS = [
  ['txtpod', 'https://txtpod.app/'],
  ['NoSnus', 'https://nosnus.app/'],
  ['ftnss', 'https://ftnss.app/'],
  ['AussieCamps', 'https://aussiecamps.app/'],
  ['KiwiCamping', 'https://campingapp.nz/'],
  ['Levo', 'https://omggg.wtf/levo/'],
];

const OTHER_APPS_LABELS = {
  de: 'Weitere Apps', es: 'Otras apps', 'es-419': 'Otras apps', fr: 'Autres apps', hi: 'अन्य ऐप्स',
  id: 'Aplikasi lainnya', it: 'Altre app', ja: 'その他のアプリ', ko: '다른 앱', nl: 'Andere apps',
  pl: 'Inne aplikacje', pt: 'Outras apps', 'pt-BR': 'Outros apps', ro: 'Alte aplicații',
  ru: 'Другие приложения', tr: 'Diğer uygulamalar', 'zh-Hans': '其他应用', 'zh-Hant': '其他 App',
};

function setFooterApps(html) {
  if (!/<nav\s+class="footer-links"/i.test(html)) return html;
  const links = CNTXT_APPS.map(([name, href]) => `<a href="${href}">${name}</a>`).join('\n              ');
  const block = [
    '<!-- left:footer-apps:start -->',
    // The list's own styles travel with the markup, so a visitor with an older style.css still sees a list.
    '          <style>',
    '          .apps-menu .lang-switcher__menu { width: min(200px, calc(100vw - 32px)); }',
    '          .apps-menu .lang-switcher__menu a { display: flex; align-items: center; width: 100%; min-height: 36px; padding: 8px 10px; border-radius: 6px; color: var(--text); font-size: 14px; text-align: left; text-decoration: none; }',
    '          .apps-menu .lang-switcher__menu a:hover { background: var(--bg-muted); color: var(--text); }',
    '          </style>',
    '          <div class="lang-switcher apps-menu" data-apps-menu translate="no">',
    '            <a class="lang-switcher__button" href="#" role="button" aria-haspopup="true" aria-expanded="false" data-apps-button>Other apps</a>',
    '            <div class="lang-switcher__menu" hidden data-apps-list>',
    `              ${links}`,
    '            </div>',
    '          </div>',
    '          <script>',
    '          (function () {',
    "            var root = document.querySelector('[data-apps-menu]');",
    '            if (!root) return;',
    "            var trigger = root.querySelector('[data-apps-button]');",
    "            var menu = root.querySelector('[data-apps-list]');",
    '            if (!trigger || !menu) return;',
    `            var LABELS = ${JSON.stringify(OTHER_APPS_LABELS)};`,
    '            var label = LABELS[document.documentElement.lang];',
    '            if (label) trigger.textContent = label;',
    '            function setOpen(open) {',
    '              menu.hidden = !open;',
    "              trigger.setAttribute('aria-expanded', open ? 'true' : 'false');",
    '              if (!open) return;',
    '              // Keep the list on the screen whichever side of the row the item ends up on.',
    "              menu.style.left = menu.style.right = '';",
    '              var box = menu.getBoundingClientRect();',
    '              var width = document.documentElement.clientWidth;',
    "              if (box.right > width - 8) { menu.style.left = 'auto'; menu.style.right = '0'; }",
    "              else if (box.left < 8) { menu.style.left = '0'; menu.style.right = 'auto'; }",
    '            }',
    "            trigger.addEventListener('click', function (event) {",
    '              event.preventDefault();',
    '              setOpen(menu.hidden);',
    '            });',
    "            document.addEventListener('click', function (event) {",
    '              if (!root.contains(event.target)) setOpen(false);',
    '            });',
    "            document.addEventListener('keydown', function (event) {",
    "              if (event.key === 'Escape') setOpen(false);",
    '            });',
    '          })();',
    '          </script>',
    '          <!-- left:footer-apps:end -->',
  ].join('\n');
  html = removeBlock(html, 'footer-apps');
  return html.replace(/(<nav\s+class="footer-links"[^>]*>[\s\S]*?)(\s*(?:<!-- i18n:switcher:start -->|<\/nav>))/i,
    (full, before, tail) => `${before}\n          ${block}${tail}`);
}

function dedupeHreflang(html) {
  // Stray copies of en/x-default left outside the managed hreflang block.
  return html.replace(/(<!-- i18n:hreflang:end -->)((?:\s*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/?>)+)/g, '$1');
}

function setMeta(html, name, content) {
  const tag = `<meta name="${name}" content="${content}" />`;
  const re = new RegExp(`<meta\\s+name="${name.replace(/[:]/g, '\\:')}"[^>]*>`, 'i');
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/(<meta\s+name="viewport"[^>]*>)/i, `$1\n  ${tag}`);
}

async function loadOptional(file) {
  const full = path.join(ROOT, file);
  return existsSync(full) ? fs.readFile(full, 'utf8') : null;
}

export async function run({ quiet = false } = {}) {
  const config = (await readJson('site.config.json', {})) || {};
  const gaId = (config.ga4MeasurementId || '').trim();
  const analyticsPartial = gaId ? await loadOptional('partials/analytics.html') : null;
  const consentPartial = gaId ? await loadOptional('partials/consent-banner.html') : null;
  const appstore = (!process.env.LEFT_SKIP_APPSTORE && existsSync(path.join(ROOT, 'scripts/lib/appstore.mjs'))) ? await import('./lib/appstore.mjs') : null;

  const familyPages = new Map();
  for (const f of FAMILIES) familyPages.set(f.id, new Set(await listFamilyPages(f)));

  const pages = await englishPages();
  const pending = new Set(pendingPages(buildDate()).map(p => `/${pageToUrlPath(p)}`));
  let changed = 0, linksOn = 0;
  for (const page of pages) {
    const file = path.join(ROOT, page);
    const before = await fs.readFile(file, 'utf8');
    let html = before;
    const isDocument = /<html[\s>]/i.test(html);
    if (!isDocument) continue;

    html = cleanInternalLinks(html, page);
    // Links to queued pages (lib/queued.mjs) switch on once their target is live.
    const queued = resolveQueuedLinks(html, target => pending.has(target));
    html = queued.html;
    linksOn += queued.resolved.length;
    html = setCanonical(html, page);
    html = setRobots(html, page);
    html = dedupeHreflang(html);
    if (/<div\s+class="nav-links"/i.test(html)) html = setPrimaryNav(html, page);
    html = setFooterExtras(html);
    html = setFooterApps(html);
    html = setMeta(html, 'left:content-type', contentType(page));
    if (config.naverSiteVerification) html = setMeta(html, 'naver-site-verification', config.naverSiteVerification); // Naver Search Advisor (ko)

    const indexable = !NOINDEX.has(page);
    const handBanner = /<meta\s+name="apple-itunes-app"/i.test(html) && !/<!-- left:smart-banner:start -->/.test(html);
    if ((indexable || handBanner) && !NO_ANALYTICS.has(page) && page !== 'web.html') {
      if (!handBanner) {
        const banner = appstore?.smartBannerMeta ? appstore.smartBannerMeta({ page, locale: 'en' }) : `<meta name="apple-itunes-app" content="app-id=${config.appId || '6740155884'}">`;
        html = upsertBlock(html, 'smart-banner', `  ${banner}`, /<meta\s+name="viewport"[^>]*>/i);
      } else if (appstore?.retagSmartBanner) {
        // Hand-written banner (the home pages pass an app-argument): keep that, set this page's campaign token.
        html = appstore.retagSmartBanner(html, { page, locale: 'en' });
      }
    }

    if (!NO_ANALYTICS.has(page)) {
      if (analyticsPartial) {
        const payload = analyticsPartial.trim()
          .replaceAll('__GA4_ID__', gaId)
          .replaceAll('__GA4_EXCLUDED__', JSON.stringify(config.analyticsExcludedPaths || []));
        const anchor = /<!-- i18n:auto-detect:end -->/.test(html) ? /<!-- i18n:auto-detect:end -->/ : /<meta\s+name="viewport"[^>]*>/i;
        html = upsertBlock(html, 'analytics', payload, anchor);
      } else {
        html = removeBlock(html, 'analytics');
      }
      if (consentPartial) html = upsertBlock(html, 'consent', consentPartial.trim(), /<\/body>/i, 'before');
      else html = removeBlock(html, 'consent');
      if (appstore?.rewriteAppStoreLinks) {
        html = appstore.rewriteAppStoreLinks(html, { page, locale: 'en' });
      }
    }

    if (html !== before) {
      await fs.writeFile(file, html);
      changed++;
    }
  }
  if (!quiet) console.log(`[inject] ${pages.length} English pages checked, ${changed} updated${gaId ? '' : ' (analytics off: no GA4 ID yet)'}${linksOn ? `; ${linksOn} link(s) to newly live pages switched on` : ''}.`);
  return { pages, familyPages };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch(err => { console.error(err); process.exit(1); });
}
