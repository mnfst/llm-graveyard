---
checked: 2026-11-05
summary: Mistral gives 6 months' notice before retiring a GA model, 1 month for others.
sources:
  - title: Mistral model lifecycle
    url: https://docs.mistral.ai/inference/model-lifecycle
---

Mistral announces a model's deprecation as soon as a replacement is available, in General Availability or Public Preview. How long the model then lasts depends on its stage, its [model lifecycle page](https://docs.mistral.ai/inference/model-lifecycle) says: 6 months for General Availability models, and 1 month for Labs, Public Preview and third-party models. During that time the model stays accessible. Once it is retired, requests to its identifiers fail.

General Availability models receive no silent updates; Labs and Public Preview models can get them, and a Public Preview model may be retired before it reaches General Availability. Aliases such as `mistral-medium-latest` or `mistral-medium-3` move to newer versions, which can change behavior and pricing, so Mistral advises pinning a full version name such as `mistral-medium-3-5`.
