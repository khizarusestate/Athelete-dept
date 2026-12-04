# Athletic Dept — database-free admin CMS

The catalogue and store settings are stored in `data/store.json` in this repository. The Next.js API reads and updates that file through the GitHub Contents API. No database is used.

## Required Vercel environment variables

Add these to the Vercel project (Production, Preview and Development as appropriate):

- `GITHUB_TOKEN`: a fine-grained GitHub personal access token for this repository with **Contents: Read and write** permission.
- `GITHUB_REPOSITORY`: `khizarusestate/ladiesgarments`
- `ADMIN_PIN`: choose a private PIN. Do not use the demo PIN in a public deployment.
- `ADMIN_SESSION_SECRET`: a long random secret used to sign the HttpOnly admin session cookie.

Never put the GitHub token in a `NEXT_PUBLIC_*` variable or in client-side code. Redeploy after adding or changing environment variables.

## How it works

- Public storefront and product pages read the shared catalogue from `/api/store`.
- Admin changes are written to `data/store.json` through a server-side route and committed to GitHub.
- Product changes become visible to storefront visitors after the Vercel deployment/revalidation cycle. They are not guaranteed to appear instantly.
- Admin PIN verification is performed server-side and creates an HttpOnly, Secure (on HTTPS), SameSite=Strict session cookie.
- The GitHub token remains on the server.

## Current boundaries

- No database is installed.
- Product catalogue and store settings are shared across visitors.
- The current storefront has no working cart/checkout submission. Therefore the Orders and Customers screens intentionally do not fabricate orders or customer records.
- Coupon validation, customer reviews, and real payment/order processing are not connected yet.
- The fingerprint/passkey control is still a browser-side demonstration, not server-verified authentication. Use the server-verified PIN to enter the admin panel.
- The admin API must be deployed with the environment variables above before write actions will work.
