---
checked: 2026-11-05
summary: Google lists each Gemini model's earliest shutdown day and gives the exact day ahead.
sources:
  - title: Gemini deprecations
    url: https://aistudio.google.com/docs/deprecations
---

Google announces Gemini API deprecations in its release notes and tracks the shutdown dates on its [deprecations page](https://aistudio.google.com/docs/deprecations). Those dates are the earliest a model might be retired: Google says it tells users the exact day with advance notice. Once a model is shut down, it is completely turned off and its endpoint is no longer available.

A deprecated model can leave Google AI Studio before it leaves the API. gemini-2.5-pro and gemini-2.5-flash can no longer be picked in AI Studio, and the API serves them only to existing users who have used them before. Not every deprecation ends in an error either. From December 1, 2026, calls to gemini-2.5-pro are routed to gemini-3.8-flash and calls to gemini-2.5-flash to gemini-3.5-flash-lite, each billed at the new model's rates. Some older names, such as gemini-3.7-flash, already route to a newer model instead of shutting down.
