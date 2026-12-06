# Weekly check, read 7 Dec 2026 (NZ) from the cloud

The Mac and its built-in browser were not reached this run, so there is no Search Console, GA4, Bing or App Store
export in this folder. Everything here was read from the public site.

| File | What it is |
|---|---|
| `sitemap-status.tsv` | Every URL in https://getleft.app/sitemap.xml (4,528) and the status it returned, no redirects followed. All 200. |
| `top20-pages.txt` | The 20 pages whose links were checked: home, blog list, tools, web, support, press, android, 8 landing pages and the 5 biggest posts. |
| `top20-links.tsv` | Every link and asset on those pages (815), its status and the pages it is on. 714 × 200, 70 × 301 (App Store links), 13 × 404 before the fix, 18 external hosts not reachable from the cloud. |
| `lighthouse-mobile.tsv` | Lighthouse 12.8 mobile lab run, from the cloud (PageSpeed Insights' shared daily quota was used up). |

404s found:

- 12 blog-list card images (`/images/blog/<slug>-hero.webp`) for posts that reuse another post's hero image. Fixed in
  this commit.
- `/cdn-cgi/l/email-protection` on /press: Cloudflare's email obfuscation link, which only works with its JavaScript.
  Expected, not a fault.

Not checked (the cloud's network blocks these hosts): unsplash.com and pexels.com photo credits, omggg.wtf, bedfit.app,
x.com, drive.google.com, cdn.jsdelivr.net (html2canvas on /web), left-time.app and www.getleft.app.
