---
checked: 2026-11-05
summary: Anthropic gives at least 60 days' notice before retiring a publicly released model.
sources:
  - title: Anthropic model deprecations
    url: https://platform.claude.com/docs/en/about-claude/model-deprecations
---

Anthropic gives customers with active deployments at least 60 days' notice before it retires a publicly released model, by email and on its [model deprecations page](https://platform.claude.com/docs/en/about-claude/model-deprecations). A deprecated model still works, but Anthropic names a replacement and sets a retirement date. Once the model is retired, requests to it fail. Active models carry only a tentative retirement date, given as "not sooner than" a day.

These dates apply to the platforms Anthropic operates: the Claude API, Claude Platform on AWS, Claude models on Google Cloud (Anthropic managed) and Microsoft Foundry. Amazon Bedrock and Google-managed Claude on Google Cloud set their own retirement schedules, so the same model can retire on a different day there. To find the calls still sending a deprecated model, the Usage page of the Claude Console exports usage by API key and model as a CSV.
