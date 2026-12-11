# Search Console query mining: 2026-12-12 (one-off)

A one-off run of the new query mining step of the weekly check, ahead of its first scheduled run.
No page was changed: every item below needs Cristian's yes.

Data: Search Console, sc-domain:getleft.app, web search, all countries, read only in the Mac's browser.
28 days = 13 Nov to 10 Dec 2026 (96 clicks, 2.02k impressions for the whole property).
3 months = 11 Sep to 10 Dec 2026 (170 clicks, 3.59k impressions). Raw tables, query by page, are in
`docs/seo/gsc/2026-12-12/query-mining-*.tsv`.

## What the four filters found

| Filter | 28 days | 3 months | Notes |
|---|---|---|---|
| a. Questions | 19 queries, 23 impressions, 1 click | 21 queries, 25 impressions | Mostly 1 impression each. Branded questions ("is it on android", "are they free?") already rank 1 to 4 on the home page, and its FAQ answers them. |
| b. Comparisons and alternatives | 3 queries, 178 impressions, 0 clicks | 4 queries, 473 impressions, 0 clicks | Almost all "pretty progress alternatives", on the home page. |
| c. Best and top | 4 queries, 8 impressions | same | All at position 60 to 81. Nothing to act on. |
| d. 4+ words | 75 queries, 140 impressions, 7 clicks | 95 queries, 220 impressions, 10 clicks | Thin, as expected on a small site. |

The pattern that matters: for nearly every non-branded query, Google shows the home page, not the page built for
that query. /countdown-widget, /days-since-widget and /blog/pretty-progress-alternatives all exist and match the
searches, yet the home page is the one that ranks.

## Opportunities

Position 4 to 20, or many impressions and few clicks. 3-month numbers, since 28 days is thin.

| Query | Impressions | Position | CTR | Ranking page | Proposed action |
|---|---|---|---|---|---|
| pretty progress alternatives | 466 (172 in 28 days) | 7.2 | 0% | / | Get /blog/pretty-progress-alternatives ranked instead (suggestion 1) |
| days left widget iphone | 14 | 5.3 | 7.1% | / | Strengthen /countdown-widget for it (suggestion 2) |
| days left countdown app | 14 | 16.6 | 0% | / | Same page and change as above |
| time left to work widget | 7 | 10.0 | 0% | / | Add a question to /time-left-today (suggestion 4) |
| days since app iphone, free days since app, days since widget iphone, days since tracker app, time since habit app | 24 together | 15.5 to 29 | 0% | / | Add questions to /days-since-widget (suggestion 3) |
| how many weeks left in the fall semester | 1 | 6.0 | 0% | /tools/semester-countdown-calculator | Skip: the page already answers it in its FAQ |
| how much days until new year's | 1 | 11.0 | 0% | /tools/days-until-new-years-eve | Skip: one impression, seasonal, page already answers it |

Skipped as noise or out of reach: branded questions (home FAQ already has "Is Left free?" and "Which devices does
Left run on?"), the widget how-to queries on /blog/how-to-add-widgets-iphone (position 52 to 80), "best task
manager for mac" (72 to 81), the ADHD queries (61 to 93) and a stray LinkedIn search operator.

## Suggested changes

Each one, if approved, has to be made on the English page and on all 18 live translations of it.

1. **Get the Pretty Progress post to rank instead of the home page.** This is the one real opportunity: 466
   impressions in 3 months, position about 7, and not a single click, because the home page's title says nothing
   about alternatives. The dedicated post exists but Google isn't choosing it. Proposed: (a) read its URL Inspection
   in Search Console to confirm it is indexed and is its own canonical; (b) open the post with a direct answer in its
   first sentence (who the best alternative is for, and why) and move the "Checked 3 November" line below it; (c) add
   links with the exact words "Pretty Progress alternatives" from /countdown-widget, /year-progress-widget and
   /blog/pretty-progress-vs-left. The home page stays as it is (your earlier call), and this fits after the 15 Dec
   read that is already planned.
2. **/countdown-widget: answer "Is there a days left widget for iPhone?"** as an H2 or FAQ entry, first sentence
   "Yes: ...", and use the phrase "days left countdown app" once in the body. The page's title is literally "Days
   Left Widget & Countdown App for iPhone", yet the home page ranks at 5.3 and 16.6 for those two searches. Matching
   the exact question gives Google a clearer reason to show the specific page, which converts better than the home
   page for someone who already knows what they want.
3. **/days-since-widget: add "Is there a free days since app for iPhone?"** (next to the existing "free days since
   widget" question) and "Can I track time since I quit a habit?", each answered in the first sentence. Five "days
   since app" searches (24 impressions) land on the home page at 15 to 29. Small numbers, but it is a feature page
   with a clear install path.
4. **/time-left-today: add "Can I see how much of my work day is left?"** answered directly (yes, set your own start
   and end of the day, which the page's own comparison table already says Left supports). "time left to work widget"
   shows the home page at position 10.
5. **No change yet, watch:** /blog/how-to-add-widgets-iphone is being tested for 12 widget how-to searches at
   position 52 to 80. They are high-volume searches, so if it climbs into the top 20 it becomes the next target.
