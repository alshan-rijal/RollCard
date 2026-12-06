# RollCard

Make ID cards for one class + section (or office department + team) in bulk, straight from
an Excel sheet and a ZIP of photos named by roll number. Everything runs in the browser —
records and photos never leave the device.

## Stack

Next.js (App Router, static export) · React · TypeScript · Tailwind CSS v4 · Dexie (IndexedDB).

## Commands

```bash
npm run dev      # start the dev server
npm run lint     # eslint
npx tsc --noEmit # type-check
npm run build    # static export into out/
```

Serve the built app from `out/` with any static file server.
