# Google key

PageSpeed Insights gives Google's own measure of a page online. It is free, and refuses to answer without a key.

## Made by the user, once

1. In [Google Cloud](https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com), choose a project and enable « PageSpeed Insights API ».
2. In [Credentials](https://console.cloud.google.com/apis/credentials), create an API key, then restrict it to this API.
3. Store it where the script finds it, never in a chat, a file of the project or a command:
   - Claude cloud: in the network secrets of the environment, for `www.googleapis.com`, header `X-Goog-Api-Key`.
   - Computer: in the environment variable `PAGESPEED_API_KEY`.

## Search Console

The only source of the real searches that show the site, and of the pages Google kept or refused.

1. The user adds the final address in [Search Console](https://search.google.com/search-console) and proves that it is theirs.
2. They send the address of `sitemap.xml`.
3. Four weeks later, read the searches there and correct the pages that are seen but not opened.

## Limits

- The script measures a local site with Lighthouse only: Google cannot see it.
- The scores say that a page is sound, never that it will be first.
- Paid tools that estimate the volume of a search need the user's agreement.
