# getleft.app scorecard

The score is installs from the website, not traffic. One row per weekly check (Monday, New Zealand date).
Started 7 Dec 2026 by the weekly check. The 19 Oct baseline and the CNTXT-880 targets are not changed here;
this file adds a second starting point (7 Dec) and targets counted from it.

How each measure is read:

- **Search clicks, impressions, CTR, position:** Search Console, `sc-domain:getleft.app`, last 28 days.
- **Non-brand clicks:** clicks on queries that don't name Left (left app, leftapp, getleft, left widget...).
- **Indexed pages:** Search Console page indexing report, all languages. English blog posts indexed: Google's indexed
  list filtered to `/blog/` English URLs (it lags URL Inspection).
- **Web Referrer downloads:** first-time downloads with source type Web referrer, from the Mac tool (Elevate), 28 days
  and per 7-day block. Apple lags 4 to 6 days, so the window ends earlier than the Search Console one. Apple's
  analytics report (used in the 2 Dec report) counts web-referred downloads differently and higher; don't mix them.
- **Campaign-tagged downloads:** App Store Connect, Analytics, Acquisition, Campaigns, the `w-…` tokens in
  `docs/seo/campaign-tokens.tsv`, about 30 days. Apple hides each token under 5 downloads. The Detailed reports that
  Elevate reads drop every row under 5 users, so they show almost nothing; read the Campaigns page.

## Starting points and targets

| Measure | Baseline 19 Oct (CNTXT-880) | Starting point 7 Dec | Target 5 Jan 2027 (30 days) | Target 7 Mar 2027 (90 days) | For reference: CNTXT-880 targets, 18 Dec / 17 Jan |
|---|---|---|---|---|---|
| Search clicks, 28 days | 8 (3 months) | 86 (9 Nov to 6 Dec) | ≥ 120 | ≥ 300 | 200 / 450 |
| Impressions, 28 days | 316 (3 months) | 1,865 | ≥ 3,000 | ≥ 8,000 | 5,000 / 12,000 |
| CTR / average position | 2.5% / 27.9 | 4.6% / 18.9 | (watch) | (watch) | |
| Non-brand clicks, 28 days | about 0 | about 1 | ≥ 10 | ≥ 50 | 25 / 80 |
| Pages indexed (all languages) | 441 | 696 (report of 30 Nov) | ≥ 850 | ≥ 1,400 | |
| English pages indexed (of the English sitemap) | n/a | 145 of 244 (report of 30 Nov) | ≥ 175 | ≥ 220 | |
| English blog posts indexed | 0 of 48 | 62 of 105 (report of 30 Nov) | ≥ 75 | ≥ 95 | 45 / 65 of 93 |
| Web Referrer downloads, 28 days | 316 (to 14 Oct) | 356 (4 Nov to 1 Dec) | ≥ 300 (was 380; changed 14 Dec) | ≥ 550 | 550 / 650 |
| Web Referrer downloads, latest 7 days | about 59 (14 to 20 Oct) | 72 (25 Nov to 1 Dec) | ≥ 80 (was 95; changed 14 Dec) | ≥ 140 | |
| App Store clicks on the site (GA4 download_click), 28 days | n/a (GA4 started 21 Oct) | 369 (9 Nov to 6 Dec; 684 for 21 Oct to 17 Nov) | (watch) | (watch) | |
| Campaign-tagged downloads, about 30 days | 0 (tokens not live) | not read 7 Dec; last 307 (18 Oct to 16 Nov) | ≥ 200 | ≥ 300 | |

Why these targets:

- **Search.** 28-day clicks went 65 (to 8 Nov), 85 (18 Nov), 100 (26 Nov), 106 (2 Dec) and 86 now, almost all of
  them brand. Impressions are up (1,360 to 1,865) but the new ones sit low (position 19 on average, 31 in the last
  week). The 30-day targets lean on the New Year countdown season and the English-first indexing push (translations
  paused to 5 Jan). The 90-day targets assume the blog gets past 95 indexed English posts and starts to earn non-brand
  clicks. Both sit well below the 18 Nov recalibration (450 clicks and 12,000 impressions by 17 Jan), which this trend
  will not reach.
- **Installs.** Web Referrer downloads peaked at 166 and 172 a week around the domain move (21 Oct to 3 Nov), fell to
  65, and came back to 72 in the last week. Before the move they ran 55 to 116 a week. The 30-day target asks for a
  steady 95 a week (New Year resolutions usually lift time and habit apps); the 90-day target is the 18 Nov level of
  about 550 a month.
- **Indexing.** Indexed pages grew from 611 (18 Nov) to 696 (30 Nov), about 50 a week; 850 by 5 Jan needs that pace
  to hold. English blog posts: 62 of 105 are indexed, counted from the full indexed list on 7 Dec. The 2 Dec report's
  "32 of 100" was counted another way and is not comparable. The CNTXT-880 blog targets (45 by 18 Dec, 65 by 17 Jan)
  are already met or nearly met, so the targets here ask for most of the remaining English posts.

**Approved by Cristian on 7 Dec 2026:** these targets replace the CNTXT-880 targets for 17 Jan. The 18 Dec review
still records the 18 Dec targets (met: English blog posts indexed; missed: clicks, impressions, non-brand clicks, web
downloads).

**Changed by Cristian on 14 Dec 2026:** the 5 Jan web download targets went from 380 to 300 (28 days) and from 95
to 80 (7 days). The last four weeks averaged 65 a week and were falling (75, 58, 68, 58 to 11 Dec), so 380 was out of
reach. The 7 Mar targets are unchanged until the 5 Jan read.

**Decided by Cristian on 21 Dec 2026:**

- The 5 Jan targets stay as they are and are recorded as met or missed at the 5 Jan checkpoint (all were out of
  reach on 21 Dec). At that read, the 7 Mar targets are reset from the post-move baseline (about 90 clicks and 2,000
  impressions a month, about 60 web downloads a week on 21 Dec), since the 7 Dec targets assumed the left-time.app
  traffic would carry over.
- From the 5 Jan read, pages indexed are judged against the 984-URL sitemap (en, es-419, fr, ja) instead of all
  languages: ≥ 500 of 984 by 5 Jan, ≥ 750 by 7 Mar. The English blog target stays as it is.

**Decided by Cristian on 28 Dec 2026:** when the targets are reset at the 5 Jan read, the 7 Mar target for indexed pages of
the English-first sitemap goes from ≥ 750 to ≥ 500. On 25 Dec 350 of 988 were indexed, and the gap is almost all
translations (es-419 57, French 51 and Japanese 37 of 241 each).

Changing a target needs Cristian's yes. The weekly check proposes a change when a target is clearly beaten or out of
reach.

## Weekly rows

"np" means not pulled that week; it is never a zero. Rows before 7 Dec are copied from earlier reports; where they
used Apple's analytics report for downloads, the figure is left out because it is a different measure.

| Check | Windows | Clicks 28d | Impr. 28d | CTR | Pos. | Non-brand clicks | Indexed (all / EN blog) | Web Referrer 28d | Web Referrer 7d | Campaign-tagged | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 18 Nov | GSC 19 Oct to 15 Nov; App Store 16 Oct to 12 Nov | 85 | 1,830 | 4.6% | 12.1 | about 2 | 611 / 23 | 550 | n/a | 307 (to 16 Nov) | 30-day review |
| 26 Nov | GSC 27 Oct to 23 Nov; App Store 25 Oct to 21 Nov | 100 | 1,950 | 5.1% | 10.6 | about 1 | 616 / n/a | 513 | n/a | n/a | Early read |
| 2 Dec | GSC 3 to 30 Nov | 106 | 1,810 | 5.8% | 12.3 | about 1 | n/a / 32 (other method) | n/a | n/a | n/a | 3 roundups refreshed; home reverted |
| 7 Dec | GSC 9 Nov to 6 Dec; App Store 4 Nov to 1 Dec | 86 | 1,865 | 4.6% | 18.9 | about 1 | 696 / 62 | 356 | 72 | np (Apple sign-in) | Starting point. download_click 369. Bing 5 clicks, 770 impressions (7 Nov to 4 Dec). Home position slipping (7 days: 25.7, was 18.6). 12 broken blog-list images fixed |
| 14 Dec | GSC 14 Nov to 11 Dec; GA4 16 Nov to 13 Dec; App Store 14 Nov to 11 Dec | 88 | 1,996 | 4.4% | 21.9 | about 1 | 711 (report of 7 Dec) / np | 259 | 58 | np (Campaigns page not signed in) | Downloads from Apple's Analytics Reports API (Elevate not on the Mac); weekly blocks match last week's Elevate figures. download_click 379. Real GA4 users -23% (bots 40% of users). Bing 16 clicks, 1,285 impressions, 841 indexed (14 Nov to 11 Dec). Proposed: 5 Jan web download targets to 300 / 80 (needs Cristian's yes) |
| 15 Dec | Amply: GSC 17 Nov to 14 Dec; GA4 18 Nov to 15 Dec; App Store 16 Nov to 13 Dec (7d: 7 to 13 Dec) | 87 | 1,951 | 4.5% | 23.3 | about 1 | np (Amply 167 of 656 inspected; not comparable) / np | 261 | 61 | np (asc web not signed in; campaigns rows empty) | First Amply-based run. download_click 358. 7-day search clicks 15 (-32%). No loss verdicts, no reverts. 10 index requests. Bing 16 clicks, 1,310 impressions, 1,250 indexed |
| 21 Dec | GSC 21 Nov to 18 Dec; GA4 23 Nov to 20 Dec; App Store 22 Nov to 19 Dec (7d: 13 to 19 Dec); live site 20 Dec (UTC) | 89 | 2,030 | 4.4% | 23.6 | about 2 | 775 (report of 14 Dec) / np | 247 | 59 | np (asc campaigns rows still empty; w-home-n-en 5) | Weekly check and Amply follow-up. Downloads from asc Sources (Amply read 228 / 40 before 19 Dec was filled in). download_click 375. Home 7-day position 16.6 (24.8). "pretty progress alternatives" has had no impressions since 20 Nov. AI impressions 335 (-23%). Real GA4 users -24%; bots 47% of users. Web-referred purchases 46, $418.60. Bing (API via Amply) 21 clicks, 1,406 impressions, 1,423 indexed. Sitemap 984 URLs after English-first, all 200; no broken links; Lighthouse 99 to 100. No loss verdicts, no reverts. Proposed: leave 5 Jan targets (all out of reach) and reset 7 Mar at the checkpoint; indexing targets on the 984-URL sitemap (need Cristian's yes) |
| 28 Dec | GSC 28 Nov to 25 Dec; GA4 30 Nov to 27 Dec; App Store 29 Nov to 26 Dec (7d: 20 to 26 Dec); live site 27 Dec (UTC) | 75 | 2,262 | 3.3% | 24.8 | about 2 | 800, and 350 of the 988-URL sitemap (report of 25 Dec) / 76 | 263 | 72 | np (App Store Connect web session expired; w-home-n-en 5) | Weekly check and Amply follow-up. Met early: English blog posts indexed (76 of 126) and English pages indexed (205 of 268). Downloads from Apple's Analytics Reports API (Amply reads 244 because it holds 13 to 19 Dec at 40, not 59). download_click 371, but 55 in the last 7 days (91). Christmas week: 14 clicks (21), 581 impressions (488). "left time" 44 impressions in 7 days (7) after the 19 Dec retitle. AI impressions 344, 15.2% of all. Real GA4 users -9%; bots 51% of users. Web-referred purchases 43, $354.41. Bing (API via Amply) 25 clicks, 1,580 impressions, 1,532 indexed. Sitemap 991 URLs, all 200; no broken links on the top 20 pages; Lighthouse 98 to 100. No edits, no reverts. Proposed: 7 Mar sitemap target to 500 at the 5 Jan reset (needs Cristian's yes) |
