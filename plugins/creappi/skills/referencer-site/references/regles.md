# Rules

What Google says it uses, and what it says it ignores. Each rule links its source. Check the source again before relying on a rule that changed the site: Google removes features without notice.

## Page

| Rule | Source |
| --- | --- |
| One page per thing people look for, with words they use | [Starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) |
| Title unique, exact, short: what the page is, then the name | [Title links](https://developers.google.com/search/docs/appearance/title-link) |
| Description unique, one or two sentences that make someone come | [Snippets](https://developers.google.com/search/docs/appearance/snippet) |
| Link words say where the link goes | [Links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) |
| Images described by `alt`, light, near the text they illustrate | [Images](https://developers.google.com/search/docs/appearance/google-images) |
| Text present in the HTML, without waiting for a script | [JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |
| One address per page, given by `canonical` | [Canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) |
| Same content on a phone | [Mobile](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing) |
| Fast, stable, quick to answer | [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals) |

## Site

- Close a private page with `noindex`, never with `robots.txt`: a page that Google cannot read may still be listed ([noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)).
- List in `sitemap.xml` only the pages for Google, at their final address, and name it in `robots.txt` ([sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).
- Answer 404 for an unknown page, and redirect an address that moved ([redirects](https://developers.google.com/search/docs/crawling-indexing/301-redirects)).
- Give each video a page made for watching it, with its `VideoObject` ([video](https://developers.google.com/search/docs/appearance/video)).
- Describe the company once with `Organization` and `WebSite` on the home page ([structured data](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)).

## Never

- Invent a review, a rating, a customer or a figure, in the page or in its structured data.
- Repeat a word to be found, hide text, or make pages that differ only by a town ([spam policies](https://developers.google.com/search/docs/essentials/spam-policies)).
- Lose time on `keywords`, the length of a text, the order of headings, `llms.txt`, or pages rewritten for AI answers: Google says these do nothing ([starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [AI guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).
- Add `FAQPage` or `HowTo` for a rich result: Google no longer shows them.
- Promise a date or a place: an effect takes weeks, sometimes months.
