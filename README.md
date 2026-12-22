# MBSC

Website for MBSC Constructions. Live at https://mbsc-constructions.mbsc.workers.dev (Cloudflare Worker `mbsc-constructions`).

- `public/` is what customers see. The owner area opens from "Owner login" in the footer (`#owner`).
- `src/worker.js` is the server. It stores works, photos and contact details, and lets only the signed-in owner change them.
- `preview/` makes a trial copy that needs no server: `sh preview/build.sh <folder>`.

## Putting it online (Cloudflare Workers)

1. In Cloudflare, create a Worker by connecting this repository. The deploy command is `npx wrangler deploy`.
2. In the Worker's settings, add a secret named `ADMIN_PASSWORD` with at least 10 characters. Changing it signs out every device.

To run it on a computer, put `ADMIN_PASSWORD=...` in a file named `.dev.vars` and use `npm run dev`.
