# Athletic Dept — database-free store and admin CMS

The product catalogue and store settings live in `data/store.json`. The Next.js API reads and updates it through the GitHub Contents API. No database is used.

Guest orders are stored separately in `data/orders.enc.json`. The file contains AES-256-GCM encrypted data; customer names, phone numbers, addresses, email addresses and order contents are not stored in plaintext in the public repository. The encryption key exists only as a Vercel server environment variable.

## Required Vercel environment variables

Add these to the Vercel project for every deployment environment you use (Production, Preview and Development):

- `GITHUB_TOKEN`: fine-grained GitHub PAT restricted to this repository, with **Contents: Read and write**.
- `GITHUB_REPOSITORY`: `khizarusestate/ladiesgarments`
- `ADMIN_PIN`: private admin PIN. Never commit this value.
- `ADMIN_SESSION_SECRET`: long random secret used to sign the HttpOnly admin session.
- `ORDER_DATA_SECRET`: a separate random secret of at least 32 characters used to encrypt order/customer data. Generate with `openssl rand -hex 32`.

Never put secrets in a `NEXT_PUBLIC_*` variable or client-side code. Do not commit secrets to this public repository. Redeploy after adding or changing environment variables. Keep a secure backup of `ORDER_DATA_SECRET`: losing it makes existing encrypted orders unreadable.

## Current functionality

- Public storefront reads active catalogue products and computed availability.
- Product detail pages add items to a browser-local shopping bag.
- Storefront equipment search and Cricket/Football/Hockey category filters are available.
- Admin can create, pause, activate and delete percentage or fixed-value coupons; checkout validates coupon eligibility and discount on the server.
- Guest orders receive a private 256-bit tracking link. The encrypted order file stores only the SHA-256 hash of that tracking token; the public tracking endpoint returns status and item summary, not delivery contact details.
- Cart quantities can be changed or removed; no customer account is required.
- Guest checkout supports cash on delivery and validates current product prices, active status and remaining stock on the server.
- Shipping fee and free-shipping threshold are calculated server-side from store settings.
- Orders are saved in a separate encrypted GitHub file. The public catalogue does not contain customer/order data.
- Admin order and customer screens read decrypted records only after a valid admin session.
- Admin can update order status, export order records to CSV and open a prefilled WhatsApp message for a customer from the order desk.
- Product, inventory and store settings changes are committed through the server-side GitHub API.
- Stock reservations are calculated from all non-cancelled orders. Cancelled orders release their reserved quantity.
- Admin PIN and passkey authentication remain server-side. Passkeys store public credential material only, not biometric data.

## Important operational limits

- This deployment currently accepts **Cash on Delivery only**. JazzCash/Easypaisa require merchant credentials, callback/webhook configuration and a payment verification flow; do not mark a transfer as paid based only on a customer screenshot.
- WhatsApp updates are manual click-to-chat links from the admin order desk. Automated WhatsApp notifications still require an approved WhatsApp Business API account and credentials.
- GitHub Contents API is file-based storage, not a transactional database. Concurrent order writes use GitHub's file SHA as an optimistic concurrency check; a conflicting submission may need the customer to retry.
- The encrypted order file is still stored in a public repository, but its contents are authenticated ciphertext. Keep `ORDER_DATA_SECRET` private and backed up.
- Coupon definitions are public catalogue metadata; order/customer information remains encrypted.
- Product reviews and ratings are not enabled yet.
- Checkout includes a basic honeypot against simple bots, but it does not replace a production-grade rate limiter or abuse-prevention service.
- If the production domain changes, register passkeys again on the new domain.

## First-time passkey registration

Open `/admin-gate`, choose **PIN CODE**, enter the admin PIN, then select **VERIFY PIN & REGISTER FINGERPRINT**. Complete the device's fingerprint/face/screen-lock prompt. After registration, use **FINGERPRINT** for subsequent sign-ins.
