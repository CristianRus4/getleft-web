# Internal linking rounds

One CSV per round, one row per link (English). Every link is also in each live translation of the source page, pointing to the same-language target; `/web` has one version for all languages.

**Rules:** at most one round a month. At most 3 to 5 new links per page, each target once per page, none in headings or the first sentence, varied link text, final URLs only.

## Round 1, 2026-12-28

- 28 links on 25 English pages to 8 target pages. Approved by Cristian on 28 Dec 2026.
- "Before" numbers: Search Console, web search, 25 Sep to 24 Dec 2026, for the whole target page. `query_basis` says whether the main query was seen in Search Console or is only the search the page is written for. Checked page by page on 29 Dec: Search Console names no searches at all for /blog/color-widgets-alternatives, /tools/end-of-fasting-calculator, /tools/quarter-countdown-calculator and /days-since-widget (too few impressions, hidden for privacy).
- Undo: replace `html_after` with `text_before` on the source page and in the translation catalogs, or revert the commit.

**Similar pages with no new links, to compare against** (same window: position, clicks, impressions)

| Page | Position | Clicks | Impressions |
|---|---|---|---|
| /countdown-widget | 11.0 | 0 | 10 |
| /habit-tracker | 9.0 | 0 | 4 |
| /blog/widgetsmith-alternatives | 3.4 | 0 | 8 |
| /blog/productive-app-alternatives | 3.0 | 0 | 4 |
| /tools/weeks-left-in-year | 4.8 | 0 | 4 |
| /tools/days-left-in-month | 4.0 | 0 | 4 |

`/blog/widgetsmith-alternatives` received no links but does hold one new outgoing link.

**Check: 1 Feb 2027.** Compare 5 weeks after the change with the 5 weeks before it, for the targets and the pages above. Numbers this small move by chance, the calculators are seasonal around New Year, and links may not be the only cause.
