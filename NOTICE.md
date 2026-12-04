# Notice

This is a modified version of
[portfolio-react](https://github.com/Sagargupta16/portfolio-react) by Sagar
Gupta, taken from commit `83b9cab` (v4.25.0). The original is licensed under
the GNU General Public License v3.0, and so is this version (`LICENSE`).

Modified by Tristan Morton from 2026-11-21.

## What was removed from the original

The original is the upstream repository at commit `83b9cab`. The first fork
commit here, `Import portfolio-react 83b9cab ... without its identity and
service connections`, is that code with the following already removed; later
commits show as changes to it.

- **Identity.** The original author's name, handles, email address, domain,
  employer and school names and logos, illustrated likeness (the bust, the
  section mascot art and the footer character), personal mark, résumé, and
  social and profile links.
- **Integrations.** The contact form's mail service account, the live data
  fetches of the original author's accounts, the résumé download from the
  original's releases, analytics scripts, and the original canonical, Open
  Graph, Twitter and structured-data values.
- **Content.** Every value in `data/*.json`.
- **Project files.** The original changelog, contributing guide, security
  policy, issue and workflow files, and dependency-bot configuration.

## What was changed

- The site is served from `/` instead of `/portfolio-react/`, and Vercel
  deploys it instead of GitHub Pages.
- The content in `data/*.json` is the site owner's.
- The theme, the character art, the brand mark, the project and role scenes and
  their animations are new. The original's cover scenes stay in the source as a
  reference and are not built into the site.
- The contact form sends through the site owner's own EmailJS account.
- The weekly data sync and the live contribution calendar read the site owner's
  accounts.
- The résumé is built from the site owner's own source.
- The site's Settings menu opens Licenses: the license and this notice,
  which credits and links the original repository.
