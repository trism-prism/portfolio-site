# portfolio-site

Tristan Morton's portfolio site. It is a modified version of
[portfolio-react](https://github.com/Sagargupta16/portfolio-react) by Sagar
Gupta, taken from commit `83b9cab` and licensed GPL-3.0. All text and art in it
are placeholders until the design is settled; see `NOTICE.md` for what was
changed and removed.

React 19, Vite 8, Tailwind v4 and Motion. The site reads its content from
`data/*.json` and calls no outside service.

## Run

```sh
pnpm install
pnpm dev            # http://localhost:3000/
pnpm build          # static site in build/
pnpm test
pnpm validate:data
```

`scripts/check.ps1 -Tier fast|quick|full` runs the checks in order (types and
lint; plus tests and data validation; plus the build).

## Credit and license

Based on [portfolio-react](https://github.com/Sagargupta16/portfolio-react) by
Sagar Gupta. The credit also sits in the site footer.

Licensed under the GNU General Public License v3.0; the full text is in
`LICENSE`. Changes are listed in `NOTICE.md`.
