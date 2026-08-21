# Running Locally

## Requirements

- **Node.js 18 or newer** (LTS recommended). Check with `node -v`.
- npm (bundled with Node).

## Standard setup

```sh
npm install
npm run dev        # http://localhost:8080
```

## Running on an old / low-spec laptop

The shipped app is tiny (~42 KB gzipped JS), so it runs fine on modest hardware.
The heavy part is the dev server and `npm install`, not the app itself.

**Lightest path — build once, then serve the static files:**

```sh
npm install --no-audit --no-fund   # fewer background tasks
npm run build                       # produces ./dist
npx serve dist                      # or: python3 -m http.server -d dist 8080
```

Serving `dist/` uses a fraction of the memory the dev server does — best for
older machines.

**Tips for weak hardware**

- Close other apps; `npm install` and the first build are the RAM-hungry steps.
- If `npm install` struggles, try `pnpm` (smaller, faster installs).
- Use a current browser (recent Chrome, Firefox, or Edge) — the app targets
  modern-ish browsers.
- To open it from another device on the same network, the dev server already
  binds all interfaces; visit `http://<laptop-ip>:8080`.
- If the dev server feels sluggish, prefer the build-and-serve path above.
