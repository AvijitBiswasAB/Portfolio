# Designs

The site ships five designs. All of them read the same data (`GET /api/profile`) and post the
contact form to `POST /api/contact`, so content is edited in one place: `backend/src/data/profile.js`.

| Design      | URL         | Code                                  |
| ----------- | ----------- | ------------------------------------- |
| **Aurora** (main) | `/`         | `designs/aurora/`                     |
| Pop         | `/pop/`     | `designs/pop/`                        |
| Prism       | `/prism/`   | `designs/prism/`                      |
| Cosmos      | `/cosmos/`  | `designs/cosmos/`                     |
| Classic     | `/classic/` | `src/` (the original site, unchanged) |

Every page has a **Design** switcher in the bottom-right corner to jump between them.

## Change which design is the main one

1. In `frontend/index.html`, change the script path, e.g. `/designs/aurora/main.jsx` → `/designs/pop/main.jsx`.
2. In `designs/shared/Switcher.jsx`, set `MAIN` to the same design (`'pop'`).
3. If the old main design should still have its own page, add a `frontend/<name>/index.html`
   (copy `pop/index.html` and change the script path) and list it in `vite.config.js` → `build.rollupOptions.input`.

## Files

- `shared/data.js`: hooks that load the profile and drive the contact form (reuses `src/api.js`)
- `shared/motion.jsx`: scroll reveal and count-up numbers
- `shared/Switcher.jsx`: the floating design switcher; `classic-switcher.jsx` mounts it on the Classic page
- `<design>/main.jsx` + `<design>/<design>.css`: one folder per design, plain CSS (no Tailwind),
  so nothing leaks into the Classic site's styles

## Run locally

```bash
npm run dev   # from the repo root: API on 5001, site on http://localhost:5173
```
