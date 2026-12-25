# Game-Flow Sync Backend

The preview frontend calls `https://game-flow-sync.daniel-fuerderer.workers.dev/api/sessions`.

## Deployment

From `cloudflare/`, run `npx wrangler deploy` after authenticating with `npx wrangler login` to the Cloudflare account whose workers.dev subdomain is `daniel-fuerderer`. Requires an account with Durable Objects enabled. If the assigned URL differs, update `SYNC_API` in `preview/app.js`.

The worker stores each session in a SQLite-backed Durable Object. Sessions are editable by anyone holding their unguessable 128-bit session ID. There is no separate login, session revocation or authorization beyond the possession of the link. Treat links as secrets.

The preview polls every 1.5 seconds and sends changes on a short debounce. Concurrent writes use revision checks; a conflicting local write is rejected and the user is prompted to reenter it. This is *not* full offline multi-writer merging. Local storage still backs up the latest state on each device. The backend must be deployed separately; the GitHub Pages workflow does not deploy Cloudflare Workers.
