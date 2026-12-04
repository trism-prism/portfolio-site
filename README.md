# portfolio-site

Tristan Morton's portfolio site. It is a modified version of
[portfolio-react](https://github.com/Sagargupta16/portfolio-react) by Sagar
Gupta, taken from commit `83b9cab` and licensed GPL-3.0; see `NOTICE.md` for
what was changed and removed.

React 19, Vite 8, Tailwind v4 and Motion. The site reads its content from
`data/*.json`. In the browser it calls two outside services: EmailJS for the
contact form and a public contributions API for the GitHub calendar.

## Run

```sh
pnpm install
pnpm dev            # http://localhost:3000/
pnpm build          # static site in build/
pnpm test
pnpm validate:data
```

`scripts/check.ps1 -Tier fast|quick|full` runs the checks in order (formatting,
lint and types; plus data validation and tests; plus the dependency audit and
the build).

## Credit and license

Based on [portfolio-react](https://github.com/Sagargupta16/portfolio-react) by
Sagar Gupta. On the site, Settings → Licenses shows the license and
`NOTICE.md`, which carries the credit.

Licensed under the GNU General Public License v3.0; the full text is in
`LICENSE`. Changes are listed in `NOTICE.md`.
