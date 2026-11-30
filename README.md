# Model deprecations

An open catalogue of AI model deprecations: which models are going away, on which provider, when, and what to use
instead. Every date comes from the provider's own page, which each entry links.

Browse it at [manifest.build/models](https://manifest.build/models/). This repository is the source of truth behind
those pages: one YAML file per model, MIT licensed, open to corrections.

[![CI](https://github.com/mnfst/model-deprecations/actions/workflows/ci.yml/badge.svg)](https://github.com/mnfst/model-deprecations/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Made by [Manifest](https://manifest.build/), the open source LLM gateway. Manifest reads this catalogue to warn you
when a model you route to is about to stop working.

## Use the data

One small JSON file lists every model, with its dates and the page that explains it:

```bash
curl https://manifest.build/models/catalog.json
```

```json
{
  "version": 1,
  "generated_at": "2026-11-27T21:00:12.419Z",
  "imminent_days": 30,
  "providers": [
    {
      "slug": "openai",
      "name": "OpenAI",
      "aliases": ["openai"],
      "url": "https://manifest.build/models/openai/"
    }
  ],
  "models": [
    {
      "provider": "openai",
      "model": "gpt-4o-mini-tts",
      "outcome": "fails",
      "announced_on": null,
      "shutdown_on": "2027-01-06",
      "replacement": "Move to gpt-realtime-2.1-mini, recommended by OpenAI.",
      "url": "https://manifest.build/models/openai/gpt-4o-mini-tts/"
    }
  ]
}
```

- `model` is the id you send to that provider.
- `outcome` is `fails` (calls stop working on `shutdown_on`) or `redirected` (the provider routes calls to a newer model).
- `shutdown_on` is `null` when the provider has announced the deprecation without a day.
- Fields are only ever added to version 1.

The same files are on this repository's `dist` branch, with `snapshot.json` (everything the pages show) and
`schema.json` (the JSON Schema of the YAML files).

## How the data gets here

Two hands write this catalogue:

- **A scout.** Every day a program reads the providers' deprecation pages, changelogs and model lists, and opens a
  pull request here with what changed.
- **People.** Anyone can correct a date, add a replacement or add a model the scout missed. See
  [CONTRIBUTING.md](CONTRIBUTING.md).

The scout never overwrites a person's edit. It remembers what it last said about each field (`.scout/`); a field
someone has changed since is left alone, and when the scout later disagrees with it, the pull request says so
instead of changing the file.

## Layout

| Path                            | What it holds                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------ |
| `models/<provider>/<slug>.yaml` | One model's retirement. Its page is `manifest.build/models/<provider>/<slug>/` |
| `providers/<slug>.yaml`         | A provider: name, host, sources, the error its API returns for a retired model |
| `intros/<slug>.md`              | A provider's deprecation policy in plain words                                 |
| `logos/<slug>.png`              | A provider's logo                                                              |
| `catalog.config.yaml`           | Settings: the site's address, what "imminent" means, providers left out        |
| `.scout/`                       | What the scout last said. Never edited by hand                                 |
| `redirects/legacy-map.json`     | The URLs of modeldeprecations.dev, this catalogue's first address              |

## A model's file

```yaml
model: gpt-4o-mini-tts
title: gpt-4o-mini-tts stops working
outcome: fails
shutdown_on: 2027-01-06
replacement: Move to gpt-realtime-2.1-mini, recommended by OpenAI.
summary: >-
  On January 6, 2027, OpenAI will shut down the model gpt-4o-mini-tts. Calls targeting this model
  will fail after that day.
quote: >-
  Shutdown date: Jan 6, 2027; Affected model: gpt-4o-mini-tts; Recommended replacement:
  gpt-realtime-2.1-mini
source:
  kind: model_deprecations
  url: https://developers.openai.com/api/docs/deprecations
published_at: 2026-10-19T22:50:15.565Z
updated_at: 2026-11-13T17:12:48.742Z
```

Every field is described in [`src/schema/model.ts`](src/schema/model.ts).

## Commands

```bash
npm ci
npm run validate       # every file against its schema
npm test
npm run build          # writes dist/catalog.json, dist/snapshot.json, dist/schema.json, dist/redirects.json
npm run scout:import -- --snapshot <file or URL>   # bring in the scout's data (maintainers)
npm run worker:dev     # the redirects of the old domain, locally
```

## modeldeprecations.dev

The catalogue started at modeldeprecations.dev. Every URL of that site now redirects for good to its page on
manifest.build, through a small Cloudflare Worker in this repository (`src/worker/`).

## License

MIT. Cite a page when you quote it; the providers' own pages remain the authority on their dates.
