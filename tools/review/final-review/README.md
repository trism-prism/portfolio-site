# Final review QA scripts (2026-12-03)

Written by the final code review (`docs/redesign/review/FINAL-CODE-REVIEW-2026-12-03.md`); used by `docs/redesign/tasks/final-polish.md`. Run from a scratch folder outside the repo, against a running server (`pnpm vite preview --port 3257 --strictPort` after `pnpm build`, or the dev server on 3217). Playwright comes from `C:/Studio/code/web/kiln/node_modules/playwright`.

| Script | Usage | Checks |
|---|---|---|
| `runtime.cjs` | `node runtime.cjs <base>` | 1 console errors, failed requests, external hosts, canvas sizes, four undefined CSS vars · 2 deep link `#contact`, reload reset, unknown `?project=` · 3 Site Index keyboard (Enter on a chevron, Ctrl+Shift+K, search "experience") · 4 Twilight attribute timeline · 5 print emulation: invisible text blocks, writes `print.pdf` · 6 Ambience On then Off: AudioContext state |
| `pdfimg.mjs` | `node pdfimg.mjs print.pdf` | renders the PDF pages to `print-NN.png` (repo's `pdf-to-img`) |
| `slow.cjs` / `normal.cjs` | `node slow.cjs <base>` | mascot PNGs delayed 2.5 s vs none; writes `slow-hero.png` / `normal-hero.png` and prints the mascot box (H2) |
| `watch.cjs` | `node watch.cjs <base>` | `data-watch` / `data-motion` per frame on load with Twilight stored |
