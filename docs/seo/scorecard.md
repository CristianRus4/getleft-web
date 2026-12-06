# getleft.app scorecard

The score is installs from the website, not traffic. One row per weekly check (Monday, New Zealand date).
Started 7 Dec 2026 by the weekly check. The 19 Oct baseline and the CNTXT-880 targets are not changed here;
this file adds a second starting point and targets counted from it.

How each measure is read:

- **Search clicks, impressions, CTR, position:** Search Console, `sc-domain:getleft.app`, last 28 days.
- **Indexed pages:** Search Console page indexing report (all languages), plus English sitemap pages and English blog
  posts in Google's indexed list (which lags URL Inspection).
- **Web Referrer downloads, 28 days:** the Mac tool's "Web Referrer" first-time downloads (Elevate or asc CLI).
  Apple's analytics report counts web-referred downloads differently and higher, so its weekly figure is kept in a
  separate column; compare trends, not totals.
- **Campaign-tagged downloads:** App Store Connect, Analytics, Acquisition, Campaigns, the `w-…` tokens in
  `docs/seo/campaign-tokens.tsv`, 28 to 30 days. Apple hides tokens under 5 downloads.

## Starting points and targets

| Measure | Baseline 19 Oct (CNTXT-880) | Starting point, 7 Dec (latest reading: 2 Dec) | Target 5 Jan 2027 (30 days) | Target 7 Mar 2027 (90 days) | For reference: CNTXT-880 targets, 18 Dec / 17 Jan |
|---|---|---|---|---|---|
| Search clicks, 28 days | 8 (3 months) | 106 (3 to 30 Nov) | ≥ 160 | ≥ 400 | 200 / 450 |
| Impressions, 28 days | 316 (3 months) | 1,810 | ≥ 3,500 | ≥ 10,000 | 5,000 / 12,000 |
| CTR / average position | 2.5% / 27.9 | 5.8% / 12.3 | (watch) | (watch) | |
| Non-brand clicks, 28 days | about 0 | about 1 | ≥ 10 | ≥ 60 | 25 / 80 |
| Pages indexed (all languages) | 441 | 616 (26 Nov) | ≥ 800 | ≥ 1,500 | |
| English pages indexed (of the English sitemap) | n/a | 116 of 239 | ≥ 150 | ≥ 200 | |
| English blog posts indexed | 0 of 48 | 32 of 100 | ≥ 50 | ≥ 80 | 45 / 65 of 93 |
| Web Referrer downloads, 28 days (Mac tool) | 316 (to 14 Oct) | 513 (25 Oct to 21 Nov, read 26 Nov) | ≥ 450 | ≥ 650 | 550 / 650 |
| Web-referred downloads per week (Apple analytics report) | n/a | 112 (week of 22 Nov) | ≥ 120 a week (average of 4 weeks) | ≥ 160 a week | |
| Campaign-tagged downloads, about 30 days | 0 (tokens not live) | 307 (18 Oct to 16 Nov) | ≥ 200 | ≥ 300 | |

Why these targets:

- **Search.** Clicks went 85 (18 Nov), 100 (26 Nov), 106 (2 Dec): about +5% a fortnight, almost all brand.
  Impressions have been flat at 1,800 to 1,950. The 30-day targets assume the New Year countdown season (late Dec,
  early Jan) and the English-first indexing push (translations paused to 5 Jan) add impressions to tools and posts.
  The 90-day targets assume the blog gets past 80 indexed English posts and begins to earn non-brand clicks. Both are
  below the 2026-11-18 recalibration (450 clicks and 12k impressions by 17 Jan), which the current trend will not
  reach.
- **Installs.** Web downloads fell for four weeks (Apple analytics: 290, 214, 148, 112 a week from 1 Nov), partly
  app-wide (all downloads −32%). The 30-day target asks to stop the fall; the 90-day target returns to the 17 Jan
  CNTXT-880 level of 650.
- **Indexing.** English blog posts indexed went from 23 (18 Nov) to 32 (2 Dec), about 4 to 5 a week. 50 by 5 Jan
  needs that pace to hold.

Changing a target needs Cristian's yes. The weekly check proposes a change when a target is clearly beaten or out of
reach.

## Weekly rows

"np" means not pulled that week (the Mac or its browser could not be reached); it is never a zero.

| Check | Data window | Clicks 28d | Impr. 28d | CTR | Pos. | Non-brand clicks | Indexed (all / EN pages / EN blog) | Web Referrer 28d (Mac tool) | Web per week (Apple) | Campaign-tagged | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 18 Nov | GSC 19 Oct to 15 Nov; App Store 16 Oct to 12 Nov | 85 | 1,830 | 4.6% | 12.1 | about 2 | 611 / n/a / 23 | 550 | n/a | 307 (to 16 Nov) | 30-day review |
| 26 Nov | GSC 27 Oct to 23 Nov; App Store 25 Oct to 21 Nov | 100 | 1,950 | 5.1% | 10.6 | about 1 | 616 / n/a / n/a | 513 | n/a | 8 above threshold | Early read |
| 2 Dec | GSC 3 to 30 Nov; App Store to 30 Nov | 106 | 1,810 | 5.8% | 12.3 | about 1 | n/a / 116 of 239 / 32 of 100 | n/a | 112 (22 Nov) | 16 above threshold | 3 roundups refreshed; home reverted |
| 7 Dec | not pulled (Mac not reached) | np | np | np | np | np | np | np | np | np | Sitemap 4,528 URLs all 200; 12 broken blog-list images fixed |
