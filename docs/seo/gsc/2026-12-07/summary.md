# Weekly check, read 7 Dec 2026 (NZ)

Two sources this week:

1. **From the cloud** (the live site): sitemap statuses, links on the top 20 pages, mobile Lighthouse.
2. **From the Mac**, read only, later the same day: App Store downloads (Elevate CLI), Search Console for both
   properties and GA4 sessions by landing page (through the Search Console and Analytics connections on the Mac).
   Not read: GA4 `download_click` by page, placement and locale; App Store Connect's Campaigns page; Bing Webmaster
   Tools. The Mac's built-in browser was not signed in to Google or Bing.

## Files

| File | What it is |
|---|---|
| `getleft-query-28d.tsv` | Search Console top 25 queries, 9 Nov to 6 Dec, with the previous 28 days' clicks and position. |
| `getleft-page-28d.tsv` | Search Console top 25 pages, same window. |
| `getleft-date.tsv` | Search Console by day, 27 Nov to 6 Dec. |
| `getleft-indexing.tsv` | Page indexing report (last updated 30 Nov). |
| `ga4-landing-28d.tsv` | GA4 sessions, engaged sessions and key events (all key events, not only `download_click`) by landing page, 9 Nov to 6 Dec. |
| `app-store-web-weekly.tsv` | Elevate: web-referrer and all first-time downloads, 7-day blocks ending Tuesday. |
| `sitemap-status.tsv` | Every URL in the sitemap (4,528) and its status, no redirects followed. All 200. |
| `top20-pages.txt`, `top20-links.tsv` | The 20 pages checked and every link and asset on them (815): 714 × 200, 70 × 301 (App Store links), 13 × 404 before the fix, 18 external hosts the cloud can't reach. |
| `lighthouse-mobile.tsv` | Lighthouse 12.8 mobile lab run from the cloud (PageSpeed Insights' shared daily quota was used up). |

## Search Console, getleft.app

| Window | Clicks | Impressions | CTR | Position |
|---|---|---|---|---|
| 7 days, 30 Nov to 6 Dec | 17 | 570 | 3.0% | 31.1 |
| Previous 7 days, 23 to 29 Nov | 28 | 421 | 6.7% | 19.4 |
| 28 days, 9 Nov to 6 Dec | 86 | 1,865 | 4.6% | 18.9 |
| Previous 28 days, 12 Oct to 8 Nov | 65 | 1,360 | 4.8% | 12.8 |

- Top countries, 28 days (clicks / impressions): India 17/198, US 15/463, UK 4/98, Germany 3/46, Poland 3/40.
- Top 7-day queries: left app 4 clicks, 61 impressions, position 4.7 (previous week 7 clicks, 4.1); left widget
  position 13.8 (previous 1.5).
- Home page, 7 days: 16 clicks, 442 impressions, position 25.7 (previous week 25 clicks, position 18.6).
- Sitemap: submitted 2 Dec, read 6 Dec, Success, 4,527 pages found.

## Search Console, left-time.app

28 days (8 Nov to 5 Dec): 0 clicks, 33 impressions, position 8.4. Still shows the move to getleft.app.

## App Store (Elevate; newest settled day 1 Dec)

| Source | 28 days, 4 Nov to 1 Dec | 7 days, 25 Nov to 1 Dec |
|---|---|---|
| App Store search | 5,634 | 930 |
| App referrer | 405 | 69 |
| Web referrer | 356 (5.5%) | 72 (6.6%) |
| App Store browse | 120 | 25 |
| Total | 6,516 | 1,096 |

- Web referrer by day, 25 Nov to 1 Dec: 7, 8, 8, 4, 18, 21, 6 (the 29 and 30 Nov jump matches GA4's Organic Social
  spike on 30 Nov).
- Web referrer by storefront, 28 days: US 84, IN 23, FR 22, DE 13, GB 12, IT 12, CA 11, JP 11, TR 9.
- Named above Apple's 5-user floor, 28 days: Instagram 26, ChatGPT 19, X 5 (downloads by referrer). By campaign
  token only w-home-n-en 5 (as app referrer); no web-referrer row passes the floor. Product page views by token:
  w-home-float-en 12, w-home-n-en 11, w-home-f-en 6, w-home-nav-en 11, w-land-hero-ru 5.

## GA4 (all key events, not only download_click)

| Window | Sessions | Engaged | Key events |
|---|---|---|---|
| 28 days, 9 Nov to 6 Dec | 3,924 | 903 | 365 |
| Previous 28 days | 3,053 | 1,195 | 574 |
| 7 days, 30 Nov to 6 Dec | 1,520 | 376 | 139 |
| Previous 7 days | 784 | 136 | 57 |

By channel, 28 days (sessions / key events): Direct 2,518/91, Organic Social 846/115, AI Assistant 314/123, Organic
Search 149/23, Referral 127/13.

## 404s found from the cloud

- 12 blog-list card images (`/images/blog/<slug>-hero.webp`) for posts that reuse another post's hero image. Fixed in
  this pull request.
- `/cdn-cgi/l/email-protection` on /press: Cloudflare's email obfuscation link, which only works with its JavaScript.
  Expected.

Not reachable from the cloud, so not checked: unsplash.com and pexels.com photo credits, omggg.wtf, bedfit.app, x.com,
drive.google.com, cdn.jsdelivr.net (html2canvas on /web), left-time.app and www.getleft.app.

## Second read on the Mac, 7 Dec (browser signed in to Google and Bing)

App Store Connect's Campaigns page is still not read: the browser is not signed in to Apple.

### GA4 download_click (Reports, Events; not sampled; modelled EEA share not shown)

| Window | Events | Users |
|---|---|---|
| 28 days, 9 Nov to 6 Dec | 369 | 342 |
| 7 days, 30 Nov to 6 Dec | 140 | 136 |

- By placement, 28 days: nav 179, hero 93, float 74, end 16, inline 4, handoff 2, result 1.
- By content type, 28 days: home 224, landing 120, blog 14, tool 5, support 4, legal 2. Last 7 days: home 113,
  landing 20, blog 5.
- By locale, 28 days: en 252, es-419 41, fr 14, ru 13, ja 11, zh-Hans 9, es-ES 5, ko 5, tr 5, de 4.
- By page: `ga4-download-click-page-28d.tsv` (72 paths). Last 7 days: / 92, /es-419/ 12, /days-since-widget 4,
  /habit-tracker 4, /days-left-wallpaper 2, then 23 paths with 1 or 2.

### Bing Webmaster Tools (newest day 4 Dec; data starts about 17 Nov)

| Window | Clicks | Impressions | CTR |
|---|---|---|---|
| 7 Nov to 4 Dec | 5 | 770 | 0.65% |
| 30 Nov to 4 Dec | 2 | 310 | 0.65% |

- Top queries, 30 days (impressions, position): left app 11 at 4.6, time left app 8 at 8.0, hours since calculator 6
  at 9.7, Dutch "days until Ramadan" 9 at about 9, what was 60 days ago 5 at 9.4, how many days until thanksgiving 5
  at 8.8. 262 queries, none with a click.
- Top pages, 30 days (clicks / impressions / position): /tools/hours-since-date 0/109/8.0, /tools/what-was-the-date
  0/76/7.2, /tools/days-since-date 0/72/8.3, /tools/days-until-winter 0/30/8.0, / 0/17/6.5, /tools/time-until-weekend
  0/17/6.8, /tools/life-expectancy-calculator 1/15/6.7, /tools/fiscal-year-progress-calculator 1/11/6.6,
  /tools/time-passed-in-year-calculator 1/6.
- Index: 610 indexed, 0 errors, 1 warning, 269 excluded. 47 backlinks.
- Sitemap: Success, last crawled 3 Dec, 4.5K URLs, 0 errors.
- IndexNow: 24.3K URLs submitted since 21 Oct; latest 7 Dec. Per day, 29 Nov to 5 Dec: 425, 634, 349, 154, 306, 363,
  118.
- Site Scan: never run.

### Search Console, indexed English pages (full indexed list, report of 30 Nov)

- 696 indexed in all; 145 English (outside the 18 language folders): 62 blog posts plus the /blog/ list, 43 tools,
  21 support pages, 17 other root pages, the home page.
- English sitemap on 7 Dec: 244 URLs, 105 of them blog posts.
- By language folder: de 43, es 42, es-419 40, fr 35, id 34, ja 34, zh-Hant 32, hi 31, ko 31, nl 29, zh-Hans 29, pl 28,
  it 27, ro 27, ru 27, tr 25, pt 24, pt-BR 13.
