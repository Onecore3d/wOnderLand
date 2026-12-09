# WonderLand — free static site

A responsive static landing page with PWA install support and basic offline caching.

## Deploy free with Cloudflare Pages

1. Put these files in the root of a GitHub repository.
2. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
3. Select this repository.
4. Framework preset: **None**. Build command: leave blank. Build output directory: `/`.
5. Deploy. Cloudflare will assign a free `*.pages.dev` address, if the chosen project name is available.

## Important
This is a static public-facing starter site. It does not include real user accounts, server-side authentication, game hosting, or a database. Those require a backend. The PWA can be installed from a supported browser after HTTPS hosting is enabled.