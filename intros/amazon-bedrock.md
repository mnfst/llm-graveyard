---
checked: 2026-11-05
summary: Amazon Bedrock gives 6 months' or 45 days' notice before a model reaches end of life.
sources:
  - title: Amazon Bedrock model lifecycle
    url: https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html
  - title: Amazon Bedrock model lifecycle (Legacy)
    url: https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html
---

Each Amazon Bedrock model is Active, Legacy or End-of-Life (EOL), shown in the console and in the `modelLifecycle` field of `GetFoundationModel` and `ListFoundationModels`. For a model launched before September 7, 2026, Amazon notifies you when it turns Legacy and keeps it there for at least 6 months before its EOL date, [its older lifecycle page](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html) says. After at least 3 months in Legacy, it can enter public extended access, at higher prices set by the model provider. For a model launched since, [the model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html) gives, where applicable, an "EOL no sooner than" date and a Legacy period of 6 months or 45 days.

Once a model is Legacy, new customers can't adopt it, and existing customers may lose access after 15 days of inactivity. After the EOL date, requests to it fail in every AWS Region, unless you have a private arrangement with the provider, and nothing migrates automatically. These dates are Bedrock's own and can differ from those the model's provider publishes, such as Anthropic's.
