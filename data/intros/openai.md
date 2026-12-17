---
checked: 2026-11-05
summary: OpenAI gives at least 6 months' notice before it shuts down a generally available model.
sources:
  - title: OpenAI deprecations
    url: https://developers.openai.com/api/docs/deprecations
---

OpenAI gives at least six months' notice before it shuts down a generally available model, and at least three months for specialized variants such as its chat, Codex and deep research models. Preview models, the ones with "preview" in their name, can go with much shorter notice, such as two weeks. A safety or compliance issue can shorten any of these, with as much notice as OpenAI can reasonably give.

When it deprecates a model, OpenAI emails the customers actively using it and lists it on its [deprecations page](https://developers.openai.com/api/docs/deprecations), with a blog post for larger changes. The List models endpoint (`GET /v1/models`) carries a `shutdown_date` field, so a script can watch for them. On the shutdown day, the model is no longer accessible. OpenAI says some developers may keep access past that day through dedicated capacity, by contacting its sales team.
