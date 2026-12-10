# Visitor counter setup

The page-view total is stored in Cloudflare D1 and updated by a Cloudflare Worker. It counts every page load, including reloads; it does not identify unique visitors or store cookies.

1. In the project folder, run `npx wrangler login`.
2. Run `npx wrangler d1 create oyaa-visit-counter`.
3. Copy the returned database ID into `database_id` in `wrangler.jsonc`.
4. Run `npx wrangler deploy`.
5. Copy the deployed Worker URL (for example, `https://oyaa-visit-counter.<your-account>.workers.dev`) into `counterEndpoint` in `index.html`.
6. Publish the updated `index.html` to GitHub Pages.

The counter stays disconnected until the database is created, the Worker is deployed, and its URL is configured. The Worker creates its table automatically on the first page view. The endpoint is public, so automated traffic or repeated reloads can increase the total.
