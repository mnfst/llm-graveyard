# Contributing

Corrections are welcome: a wrong date here is worse than no date. Most contributions change one file.

## Fix a date or a replacement

1. Open the model's file: `models/<provider>/<slug>.yaml`. Each page on manifest.build links its file ("Edit on GitHub").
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

Create `models/<provider>/<slug>.yaml`. The slug is the model's id in lower case, as it appears in the URL of its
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

If the provider is new, also add `providers/<slug>.yaml` (`name`, `host`, `site`, and the deprecation page under
`sources`).

## Remove an entry that is wrong

Delete its file and say why in the pull request. The scout will not bring it back.

## What not to touch

- `.scout/` is the scout's memory. CI refuses hand edits there.
- `redirects/legacy-map.json` is a frozen list of old URLs.

## Code

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
```

Files stay under 300 lines and functions under 50. Tests live in `tests/` and run against temporary catalogues, plus
one suite over this repository's own data.
