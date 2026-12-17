# Contributing

Corrections are welcome: a wrong date here is worse than no date. Most contributions change one file.

## Fix a date or a replacement

1. Open the model's file: `data/models/<provider>/<slug>.yaml`. Each page on manifest.build links its file ("Edit on GitHub").
2. Change the field. The rules:
   - Never guess a date. `shutdown_on` and `announced_on` are days the provider states at the URL in `source`.
   - If the provider's page moved, update `source.url`.
   - `quote` is the provider's own words, copied, not rewritten.
   - `replacement` is one sentence: what to use instead, and who recommends it.
3. Set `updated_at` to the current time (`date -u +%Y-%m-%dT%H:%M:%S.000Z`). CI asks for it when a fact changes.
4. Run `npm run validate` and open a pull request, with a link to the provider's page in its description.

Your edit is safe from the daily scout: it never overwrites a field a person changed. If the provider later changes
its page again, the scout's pull request reports the disagreement for someone to settle.

## Add a model the catalogue lacks

Create `data/models/<provider>/<slug>.yaml`. The slug is the model's id in lower case, as it appears in the URL of its
page. The smallest valid file:

```yaml
model: example-model-1
title: example-model-1 stops working
outcome: fails
shutdown_on: 2027-03-01
source:
  kind: model_deprecations
  url: https://provider.example/docs/deprecations
published_at: 2026-11-27T10:00:00.000Z
updated_at: 2026-11-27T10:00:00.000Z
```

Add `announced_on`, `replacement`, `quote`, `summary` and `migration_guide` when the provider's page gives you the
facts for them. A page is offered to search engines only once it has a date, a replacement and a summary.

`outcome` is `fails` when calls stop working on the day, `redirected` when the provider routes them to another model.

If the provider is new, also add `data/providers/<slug>.yaml` (`name`, `host`, `site`, and the deprecation page under
`sources`).

## Remove an entry that is wrong

Delete its file and say why in the pull request. The scout will not bring it back.

## What not to touch

- `data/.scout/` is the scout's memory. CI refuses hand edits there.
- `data/redirects/legacy-map.json` is a frozen list of old URLs.

## How the data gets here

- **A scout.** Every day a program reads the providers' deprecation pages, changelogs and model lists, and opens a
  pull request here with what changed. It merges by itself once its checks pass.
- **People.** Anyone can correct a date, add a replacement or add a model the scout missed.

The scout remembers what it last said about each field (`data/.scout/`). A field someone has changed since is left alone;
when the scout later disagrees with it, the pull request says so instead of changing the file.

When the scout stops listing a model, an untouched file whose shutdown day has passed stays (it is history); an
undated or future one goes (the notice was withdrawn). An import that would drop more than 10% of a provider's dated
models (at least 3) is refused as a broken read.

## Layout

| Path                                 | What it holds                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `data/models/<provider>/<slug>.yaml` | One model's retirement. Its page is `manifest.build/models/<provider>/<slug>/` |
| `data/providers/<slug>.yaml`         | A provider: name, host, sources, the error its API returns for a retired model |
| `data/intros/<slug>.md`              | A provider's deprecation policy in plain words                                 |
| `data/logos/<slug>.png`              | A provider's logo                                                              |
| `data/catalog.config.yaml`           | Settings: the site's address, what "imminent" means, providers featured or out |
| `data/.scout/`                       | What the scout last said. Never edited by hand                                 |
| `data/redirects/legacy-map.json`     | The URLs of modeldeprecations.dev, the first address, all redirected for good  |

Every field of a model's file is described in [`src/schema/model.ts`](../src/schema/model.ts).

## The published files

The build puts these on the `dist` branch: `catalog.json` (one line per model, served at
`manifest.build/models/catalog.json`), `snapshot.json` (everything the pages show), `schema.json` (the JSON Schema
of the YAML files) and `shutdowns.ics` (the calendar). In `catalog.json`, `outcome` is `fails` or `redirected`,
`shutdown_on` is `null` for a deprecation announced without a day, and fields are only ever added to version 1.

After pushing `dist`, the Publish workflow calls each deploy hook in the `SITE_DEPLOY_HOOKS` secret (one URL per
line) so manifest.build rebuilds. The site is a Cloudflare Worker: its hook lives under manifest-website → Settings →
Builds → Deploy Hooks. A missing hook or a failed call turns the run red.

The top of the README is written by `npm run readme`, every morning, by a workflow. Edit `src/readme/`, not the
README's tables.

## Code

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
npm run readme                                       # the README's countdown
npm run scout:import -- --snapshot <file or URL>     # the scout's data (maintainers)
npm run worker:dev                                   # the old domain's redirects, locally
```

modeldeprecations.dev only redirects (`src/redirects/respond.ts`). The Cloudflare Worker (`src/worker/`,
`wrangler.jsonc`) serves it today; the Vercel project `modeldeprecations-dev` runs the same answer as Routing
Middleware (`middleware.ts`, `vercel.json`), ready for the day the domain's DNS points to Vercel.

Files stay under 300 lines and functions under 50. Tests live in `tests/` and run against temporary catalogues, plus
one suite over this repository's own data.
