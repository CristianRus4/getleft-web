#!/usr/bin/env node
// One command for the whole site build and its checks:
//   node scripts/build.mjs
// 0. promote scheduled pages that are due  1. tools pages
// 2. English page normalisation (links, canonicals, nav, analytics, CTAs)
// 3. blog list cards for live posts that have none, and each post's Related list
// 4. locale copies + sitemap + publish calendar, then the App Store campaign token list,
//    then the keyword map and calendar in Amply's shapes (docs/seo/amply/)
// 5. translation report + gate
// 6. publish schedule checks  7. site checks
// Cloudflare Pages serves the committed output, so commit what this writes.
//
// BUILD_DATE=YYYY-MM-DD builds as of that New Zealand date (default: today in NZ).
// LEFT_SKIP_I18N_GATE=1 skips only the translation-engine gate (CI has no engine);
// the translation report and every other check still run.

import { execFileSync } from 'node:child_process';
import { ROOT } from './lib/site.mjs';
import { buildDate, promoteDuePages } from './lib/publish.mjs';

const date = buildDate();
const skipGate = process.env.LEFT_SKIP_I18N_GATE === '1';

process.stdout.write(`\n▸ publish\n`);
try {
  const moved = promoteDuePages(date);
  console.log(`[publish] build date ${date} (NZ): ${moved.length ? `published ${moved.join(', ')}` : 'no scheduled pages due'}.`);
} catch (err) {
  console.error(`[publish] ${err.message}\n\n✗ build step "publish" failed`);
  process.exit(1);
}

const steps = [
  ['tools', ['scripts/build-tools-seo.mjs']],
  ['inject', ['scripts/site-inject.mjs']],
  ['blog-list', ['scripts/build-blog-list.mjs']],
  ['related', ['scripts/build-related.mjs']],
  ['i18n', ['scripts/build-i18n.mjs', '--allow-missing']],
  ['campaigns', ['scripts/build-campaigns.mjs']],
  ['amply', ['scripts/build-amply.mjs']],
  ['translations', ['scripts/check-i18n.mjs', ...(skipGate ? [] : ['--gate'])]],
  ['schedule', ['scripts/check-publish.mjs']],
  ['checks', ['scripts/check-site.mjs']],
];
if (skipGate) console.log('[build] LEFT_SKIP_I18N_GATE=1: translation-engine gate skipped.');

for (const [name, args] of steps) {
  process.stdout.write(`\n▸ ${name}\n`);
  try {
    execFileSync('node', args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, BUILD_DATE: date } });
  } catch {
    console.error(`\n✗ build step "${name}" failed`);
    process.exit(1);
  }
}
console.log('\n✓ build passed');
