# Google AI visibility: 2026-12-12 (one-off)

A one-off run of the new Google AI visibility step of the weekly check, ahead of its first scheduled run.
No page was changed.

Data: Search Console, sc-domain:getleft.app, Performance > Generative AI features (Beta; covers AI Overviews and
AI Mode), web search, read only in the Mac's browser. The report shows clicks, impressions and CTR, with no
position and no queries. It can be split by page, country, device and day, but not into AI Overviews vs AI Mode.
Latest data: 10 Dec 2026. Raw tables: `docs/seo/gsc/2026-12-12/ai-features-*.tsv`.

## Verdict

AI answers already account for about a fifth of getleft.app's Google impressions. Nearly all of that is the home
page, and it earns clicks. There is no page that is widely cited and ignored, so there is nothing urgent to fix.
This report is mostly a baseline to track from here.

## 1. Totals

| Window | AI clicks | AI impressions | AI CTR | All Search impressions | AI share of impressions | AI share of clicks |
|---|---|---|---|---|---|---|
| Last 28 days (13 Nov to 10 Dec) | 23 | 381 | 6.0% | 2,019 | 18.9% | 24.0% |
| Previous 28 days (16 Oct to 12 Nov) | 15 | 272 | 5.5% | 1,504 | 18.1% | 21.1% |
| 3 months (11 Sep to 10 Dec) | 39 | 663 | 5.9% | 3,594 | 18.4% | 22.9% |

- AI impressions are up 40% on the previous 28 days, but read that with care. AI impressions only began in earnest
  on 26 Oct 2026 (before that, 1 or 2 on scattered days), so the previous window had only about 18 active days.
  Like for like, the daily rate is roughly flat at 12 to 14 a day.
- The share of impressions is steady at 18 to 19%. AI clicks convert better than search overall: 6.0% CTR against
  4.8% for all of Search.
- Mobile: 225 impressions, 8.0% CTR. Desktop: 153 impressions, 3.3% CTR.
- Top countries by AI impressions: India 79 (6 clicks), US 59 (6), UK 43 (0), Spain 18, France 17, Canada 13.

## 2. Top 10 pages by AI impressions (last 28 days)

| Page | AI impressions | Previous 28 days | AI clicks | CTR |
|---|---|---|---|---|
| / | 349 | 269 | 19 | 5.4% |
| /android | 12 | 0 | 0 | 0% |
| /blog/color-widgets-alternatives | 9 | 0 | 1 | 11.1% |
| /tools/ | 4 | 0 | 0 | 0% |
| /web | 2 | 0 | 1 | 50% |
| /blog/way-of-life-alternatives | 2 | 0 | 0 | 0% |
| /ko/countdown-widget | 2 | 0 | 0 | 0% |
| /ja/ | 1 | 0 | 1 | 100% |
| /ja/habit-tracker | 1 | 0 | 1 | 100% |
| /days-since-widget (and 8 more pages with 1 each) | 1 | 0 | 0 | 0% |

The home page has 92% of all AI impressions. Since this report has no queries, the step 4 query filters are the best
guide to what was asked: most of the home page's search impressions are the brand ("left app") and "pretty progress
alternatives".

## 3. Cited in AI answers but not visited

Only two pages have more than a couple of AI impressions and no clicks:

- **/android (12 impressions, 0 clicks).** The likely question is "is Left on Android?", and the page answers it in
  its first sentence: no, use the free web version. An AI answer that repeats that leaves little reason to click,
  which is the right outcome for a question whose answer is "no". The page already has the direct answer, the
  "Open Left on the web" button and the App Store button under the H1. No change suggested.
- **/tools/ (4 impressions, 0 clicks).** The intro opens with "A growing collection of small, fast tools", which
  gives an AI answer nothing concrete to quote. See suggestion 1.

Everything else has 1 or 2 impressions, which is too few to read.

## Suggested changes

These need Cristian's yes. If approved, each change goes on the English page and on every live translation of it.

1. **/tools/: open with a concrete, citable line.** For example: "90 free time calculators and live countdowns:
   days until a date, days since, business days, time zones, year progress and more." Exact numbers and named tools
   are what AI answers quote. The tools themselves are the reason to click, since a summary can't run a calculator.
   Low stakes (4 impressions), so do it only if it's cheap.
2. **No other page changes this week.** The home page is cited and clicked (5.4% CTR), and /android already does
   what an AI answer needs. Track the trend over the next weeks instead: AI impressions per day, AI share of
   impressions and the home page's AI CTR. It's also worth watching whether the Pretty Progress post and the
   feature pages changed today start to appear in AI answers.
