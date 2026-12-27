# MBSC

Website for MBSC Constructions. Live at https://mbscconstructions.com (Cloudflare Worker `mbsc-constructions`).

- `public/` is what customers see. The owner area opens from "Owner login" at the bottom of the page (`#owner`). Each project has its own address, `/projects/<name>-<id>`.
- `src/worker.js` is the server. It stores projects, photos, enquiries, contact and company details. Anyone can send an enquiry; only the signed-in owner can read enquiries or change anything.
- `preview/` makes a trial copy that needs no server, with the projects of the live website: `sh preview/build.sh <folder>`.

## Putting it online (Cloudflare Workers)

1. In Cloudflare, create a Worker by connecting this repository. The deploy command is `npx wrangler deploy`.
2. In the Worker's settings, add a secret named `ADMIN_PASSWORD` with at least 10 characters. Changing it signs out every device.

To run it on a computer, put `ADMIN_PASSWORD=...` in a file named `.dev.vars` and use `npm run dev`.

## What appears only when the owner fills it in

Phone, WhatsApp, working hours, company numbers, team, reviews, common questions and the cost calculator stay hidden until they are added in the owner area.
Enquiries are kept in the owner area. No message is sent to the owner's email or phone when one arrives.
