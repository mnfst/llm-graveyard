---
checked: 2026-11-05
summary: Google posts Vertex AI retirement dates at least 45 days ahead, never moving them earlier.
sources:
  - title: Google Cloud model versions and lifecycle
    url: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions
---

Google now documents the Vertex AI Gemini and embedding models under Gemini Enterprise Agent Platform, on its [model versions and lifecycle page](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/model-versions), which lists each model's retirement date. Google says a retirement date may be extended, but it won't be moved earlier than the date listed.

Some models are promised for at least 12 months after their release. The others stay active until a replacement is released and a retirement date is announced, even once the replacement has launched. When Google schedules a retirement, it posts a fixed date that gives at least 45 days to migrate. Calls to a model past its retirement date get errors; Google's quick fix is to point the application at the recommended upgrade, test the features that matter and deploy as usual.
