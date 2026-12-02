<h1 align="center">🪦 Model deprecations</h1>

<p align="center"><b>Every AI model about to stop working, the day it goes, and what to use instead.</b></p>

<p align="center">
	<sub>Read every morning from the providers' own pages: OpenAI, Anthropic, Google, AWS, Azure, Mistral, xAI and 50 more.<br>
	Star ⭐ the repo to keep it on your radar, or watch it to hear about every new deprecation.</sub>
</p>

<p align="center">
	<a href="https://manifest.build/models/">Browse the site</a> ·
	<a href="#use-the-data">Use the data</a> ·
	<a href="#add-the-shutdowns-to-your-calendar">Add to your calendar</a> ·
	<a href="CONTRIBUTING.md">Fix a date</a>
</p>

<!-- board:start: written every day by `npm run readme`, edits here are lost -->
<!-- prettier-ignore-start -->

<p align="center">
	<img alt="next 30 days: 62 shutdowns" src="https://img.shields.io/badge/next%2030%20days-62%20shutdowns-d73a49?style=flat-square">
	<img alt="scheduled: 601 models" src="https://img.shields.io/badge/scheduled-601%20models-fb8c00?style=flat-square">
	<img alt="already retired: 1,450" src="https://img.shields.io/badge/already%20retired-1%2C450-6a737d?style=flat-square">
	<img alt="providers: 60" src="https://img.shields.io/badge/providers-60-0366d6?style=flat-square">
	<img alt="updated: 2026-12-02" src="https://img.shields.io/badge/updated-2026--12--02-2ea44f?style=flat-square">
</p>

## ⏳ Shutting down in the next 30 days

> **Next to go:** [`gemini-omni-1.1-flash`](https://manifest.build/models/gemini-api/gemini-omni-1.1-flash/) on Gemini API, tomorrow (Dec 3).<br>
> **Biggest day:** Dec 11, 33 model ids stop on OpenAI, Lovable AI Gateway and OpenRouter.

<sub>As of Wednesday, December 2, 2026. 🔴 within a week · 🟠 within 30 days · ❌ calls fail · 🔀 calls go to another model</sub>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🔴 **Dec 3** · tomorrow | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-omni-1.1-flash`](https://manifest.build/models/gemini-api/gemini-omni-1.1-flash/) | ❌ fails | `gemini-omni-1.2-flash` |
| 🟠 **Dec 11** · in 9 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-5-mini`](https://manifest.build/models/openai/gpt-5-mini/), [`gpt-5-mini-2025-08-07`](https://manifest.build/models/openai/gpt-5-mini-2025-08-07/) | ❌ fails | `gpt-6.1-terra` |
| 🟠 **Dec 11** · in 9 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-5-nano`](https://manifest.build/models/openai/gpt-5-nano/), [`gpt-5-nano-2025-08-07`](https://manifest.build/models/openai/gpt-5-nano-2025-08-07/) | ❌ fails | `gpt-6-luna` |
| 🟠 **Dec 11** · in 9 days | [OpenAI](https://manifest.build/models/openai/) | [`o3`](https://manifest.build/models/openai/o3/), [`gpt-5`](https://manifest.build/models/openai/gpt-5/), [`o3-2025-04-16`](https://manifest.build/models/openai/o3-2025-04-16/), [+1 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-6.1-sol` |
| 🟠 **Dec 11** · in 9 days | [OpenAI](https://manifest.build/models/openai/) | [`o3-pro`](https://manifest.build/models/openai/o3-pro/), [`gpt-5-pro`](https://manifest.build/models/openai/gpt-5-pro/), [`o3-pro-2025-06-10`](https://manifest.build/models/openai/o3-pro-2025-06-10/), [+1 more](https://manifest.build/models/openai/) | ❌ fails | gpt-6.1-sol (reasoning.mode: pro) in the Responses API |
| 🟠 **Dec 13** · in 11 days | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`gemini-live-2.5-flash-native-audio`](https://manifest.build/models/vertex-ai/gemini-live-2.5-flash-native-audio/) | ❌ fails | `gemini-3.8-live` |
| 🟠 **Dec 18** · in 16 days | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-2.5-pro-preview-tts`](https://manifest.build/models/gemini-api/gemini-2.5-pro-preview-tts/), [`gemini-2.5-flash-preview-tts`](https://manifest.build/models/gemini-api/gemini-2.5-flash-preview-tts/), [`gemini-3.1-flash-tts-preview`](https://manifest.build/models/gemini-api/gemini-3.1-flash-tts-preview/) | ❌ fails | `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts` |

<details>
<summary><b>On gateways and inference platforms</b>: 45 more model ids in the next 30 days</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🔴 **Dec 2** · today | [Lovable AI Gateway](https://manifest.build/models/lovable-ai-gateway/) | [`anthropic/claude-haiku-4-5`](https://manifest.build/models/lovable-ai-gateway/anthropic/claude-haiku-4-5/) | ❌ fails | another model it lists |
| 🔴 **Dec 3** · tomorrow | [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | [`deepseek-v4-flash-0731`](https://manifest.build/models/azure-ai-foundry/deepseek-v4-flash-0731/) | ❌ fails | — |
| 🔴 **Dec 3** · tomorrow | [DeepInfra](https://manifest.build/models/deepinfra/) | [`ibm-granite/granite-4.2-8b`](https://manifest.build/models/deepinfra/ibm-granite/granite-4.2-8b/) | ❌ fails | `Qwen/Qwen3.5-9B` |
| 🔴 **Dec 4** · in 2 days | [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | [`mai-transcribe-2-streaming`](https://manifest.build/models/azure-ai-foundry/mai-transcribe-2-streaming/) | ❌ fails | — |
| 🔴 **Dec 6** · in 4 days | [Novita AI](https://manifest.build/models/novita-ai/) | [`tencent/hy4-preview`](https://manifest.build/models/novita-ai/tencent/hy4-preview/) | ❌ fails | `tencent/hy4` |
| 🔴 **Dec 9** · in 7 days | [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | [`ministral-3b`](https://manifest.build/models/azure-ai-foundry/ministral-3b/) | ❌ fails | `ministral-ministral-4b-instruct` |
| 🔴 **Dec 9** · in 7 days | [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | [`mistral-medium-2505`](https://manifest.build/models/azure-ai-foundry/mistral-medium-2505/) | ❌ fails | — |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`deepseek-ai/deepseek-v4-pro-0813`](https://manifest.build/models/together-ai/deepseek-ai/deepseek-v4-pro-0813/) | ❌ fails | `deepseek-ai/DeepSeek-V4.1-Flash-1017` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`deepseek-r1`](https://manifest.build/models/together-ai/deepseek-r1/) | 🔀 redirected | `DeepSeek-R1-0528` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`deepseek-v3`](https://manifest.build/models/together-ai/deepseek-v3/), [`deepseek-v3-0324`](https://manifest.build/models/together-ai/deepseek-v3-0324/) | 🔀 redirected | `DeepSeek-V3.1` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`kimi-k2`](https://manifest.build/models/together-ai/kimi-k2/) | 🔀 redirected | `Kimi-K2-0905` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`mistralai/mistral-7b-instruct-v0.3`](https://manifest.build/models/together-ai/mistralai/mistral-7b-instruct-v0.3/) | 🔀 redirected | `mistralai/Ministral-3-14B-Instruct-2512` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`openai/gpt-oss-120b`](https://manifest.build/models/together-ai/openai/gpt-oss-120b/) | ❌ fails | `zai-org/GLM-5.3-Flash` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`thinkingmachines/inkling`](https://manifest.build/models/together-ai/thinkingmachines/inkling/) | ❌ fails | `thinkingmachines/Inkling-2-Small` |
| 🔴 **Dec 9** · in 7 days | [Together AI](https://manifest.build/models/together-ai/) | [`together/tev1-4b-experimental`](https://manifest.build/models/together-ai/together/tev1-4b-experimental/) | ❌ fails | — |
| 🟠 **Dec 11** · in 9 days | [Lovable AI Gateway](https://manifest.build/models/lovable-ai-gateway/) | [`openai/gpt-5`](https://manifest.build/models/lovable-ai-gateway/openai/gpt-5/), [`openai/gpt-5-mini`](https://manifest.build/models/lovable-ai-gateway/openai/gpt-5-mini/), [`openai/gpt-5-nano`](https://manifest.build/models/lovable-ai-gateway/openai/gpt-5-nano/) | 🔀 redirected | another model it lists |
| 🟠 **Dec 11** · in 9 days | [OpenRouter](https://manifest.build/models/openrouter/) | [`openai/o3`](https://manifest.build/models/openrouter/openai/o3/), [`openai/gpt-5`](https://manifest.build/models/openrouter/openai/gpt-5/), [`openai/o3-pro`](https://manifest.build/models/openrouter/openai/o3-pro/), [+15 more](https://manifest.build/models/openrouter/) | ❌ fails | another model it lists |
| 🟠 **Dec 15** · in 13 days | [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | [`tts-hd`](https://manifest.build/models/azure-ai-foundry/tts-hd/), [`cohere-parse-v5`](https://manifest.build/models/azure-ai-foundry/cohere-parse-v5/), [`deepseek-v4.1-flash`](https://manifest.build/models/azure-ai-foundry/deepseek-v4.1-flash/), [+1 more](https://manifest.build/models/azure-ai-foundry/) | ❌ fails | — |
| 🟠 **Dec 24** · in 22 days | [Nebius](https://manifest.build/models/nebius/) | [`nvidia/nemotron-3-super-120b-a12b`](https://manifest.build/models/nebius/nvidia/nemotron-3-super-120b-a12b/) | ❌ fails | `nvidia/Nemotron-3.5-Super-VL` |
| 🟠 **Dec 24** · in 22 days | [Nebius](https://manifest.build/models/nebius/) | [`nvidia/nvidia-nemotron-3-nano-30b-a3b`](https://manifest.build/models/nebius/nvidia/nvidia-nemotron-3-nano-30b-a3b/) | ❌ fails | `nvidia/Nemotron-3_5-Lightning` |
| 🟠 **Dec 31** · in 29 days | [OpenRouter](https://manifest.build/models/openrouter/) | [`z-ai/glm-4.5`](https://manifest.build/models/openrouter/z-ai/glm-4.5/), [`z-ai/glm-4.5v`](https://manifest.build/models/openrouter/z-ai/glm-4.5v/) | ❌ fails | another model it lists |

</details>

## 🗓️ Coming up after that

<details open>
<summary><b>January 2027</b>: 43 model ids</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🟡 **Jan 6, 2027** · in 35 days | [OpenAI](https://manifest.build/models/openai/) | [`tts-1`](https://manifest.build/models/openai/tts-1/), [`tts-1-hd`](https://manifest.build/models/openai/tts-1-hd/), [`gpt-4o-mini-tts`](https://manifest.build/models/openai/gpt-4o-mini-tts/), [+2 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-realtime-2.1-mini` |
| 🟡 **Jan 8, 2027** · in 37 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`anthropic.claude-opus-4-1-20250805-v1:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-opus-4-1-20250805-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |
| 🟡 **Jan 14, 2027** · in 43 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-4o`](https://manifest.build/models/openai/gpt-4o/), [`gpt-4.1`](https://manifest.build/models/openai/gpt-4.1/), [`gpt-4o-mini`](https://manifest.build/models/openai/gpt-4o-mini/), [+6 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-6-luna` |
| 🟡 **Jan 20, 2027** · in 49 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-4o-mini-transcribe-2025-03-20`](https://manifest.build/models/openai/gpt-4o-mini-transcribe-2025-03-20/) | ❌ fails | `gpt-live-transcribe` |
| 🟡 **Jan 20, 2027** · in 49 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-audio`](https://manifest.build/models/openai/gpt-audio/), [`gpt-4o-audio`](https://manifest.build/models/openai/gpt-4o-audio/), [`gpt-audio-mini`](https://manifest.build/models/openai/gpt-audio-mini/), [+3 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-audio-1.5` |
| 🟡 **Jan 20, 2027** · in 49 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-realtime`](https://manifest.build/models/openai/gpt-realtime/), [`gpt-4o-realtime`](https://manifest.build/models/openai/gpt-4o-realtime/), [`gpt-realtime-2025-08-28`](https://manifest.build/models/openai/gpt-realtime-2025-08-28/) | ❌ fails | `gpt-realtime-2.1` |
| 🟡 **Jan 20, 2027** · in 49 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-realtime-mini`](https://manifest.build/models/openai/gpt-realtime-mini/), [`gpt-4o-mini-realtime`](https://manifest.build/models/openai/gpt-4o-mini-realtime/), [`gpt-realtime-mini-2025-12-15`](https://manifest.build/models/openai/gpt-realtime-mini-2025-12-15/) | ❌ fails | `gpt-realtime-2.1-mini` |
| 🟡 **Jan 22, 2027** · in 51 days | [Anthropic](https://manifest.build/models/anthropic/) | [`claude-opus-4-5`](https://manifest.build/models/anthropic/claude-opus-4-5/), [`claude-opus-4-5-0`](https://manifest.build/models/anthropic/claude-opus-4-5-0/), [`claude-opus-4-5-latest`](https://manifest.build/models/anthropic/claude-opus-4-5-latest/), [+1 more](https://manifest.build/models/anthropic/) | ❌ fails | `claude-opus-5-5` |
| 🟡 **Jan 22, 2027** · in 51 days | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`claude-opus-4-5`](https://manifest.build/models/vertex-ai/claude-opus-4-5/) | ❌ fails | — |
| 🟡 **Jan 28, 2027** · in 57 days | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`gemini-3.6-flash`](https://manifest.build/models/vertex-ai/gemini-3.6-flash/), [`gemini-3.7-flash`](https://manifest.build/models/vertex-ai/gemini-3.7-flash/) | ❌ fails | `gemini-4-hydrogen` |

</details>

<details>
<summary><b>February 2027</b>: 8 model ids</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🟡 **Feb 1, 2027** · in 61 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-5.5-cyber-preview`](https://manifest.build/models/openai/gpt-5.5-cyber-preview/) | ❌ fails | The most capable cyber model available to you |
| 🟡 **Feb 10, 2027** · in 70 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-image-2`](https://manifest.build/models/openai/gpt-image-2/), [`gpt-image-2-2026-04-21`](https://manifest.build/models/openai/gpt-image-2-2026-04-21/) | ❌ fails | `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` |
| 🟡 **Feb 26, 2027** · in 86 days | [OpenAI](https://manifest.build/models/openai/) | [`whisper-1`](https://manifest.build/models/openai/whisper-1/), [`gpt-4o-transcribe`](https://manifest.build/models/openai/gpt-4o-transcribe/), [`gpt-4o-mini-transcribe`](https://manifest.build/models/openai/gpt-4o-mini-transcribe/), [+2 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-live-transcribe` or `gpt-transcribe` |

</details>

<details>
<summary><b>March 2027</b>: 309 model ids</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🟡 **Mar 9, 2027** · in 97 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`writer.palmyra-x4-v1:0`](https://manifest.build/models/amazon-bedrock/writer.palmyra-x4-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |
| 🟡 **Mar 15, 2027** · in 103 days | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-2.5-flash-image`](https://manifest.build/models/gemini-api/gemini-2.5-flash-image/) | ❌ fails | `gemini-3.1-flash-lite-image` |
| 🟡 **Mar 15, 2027** · in 103 days | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`gemini-2.5-flash-image`](https://manifest.build/models/vertex-ai/gemini-2.5-flash-image/) | ❌ fails | `gemini-3.1-flash-lite-image` |
| 🟡 **Mar 21, 2027** · in 109 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`writer.palmyra-x5-v1:0`](https://manifest.build/models/amazon-bedrock/writer.palmyra-x5-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |
| 🟡 **Mar 22, 2027** · in 110 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`twelvelabs.pegasus-1-2-v1:0`](https://manifest.build/models/amazon-bedrock/twelvelabs.pegasus-1-2-v1-0/), [`twelvelabs.marengo-embed-3-0-v1:0`](https://manifest.build/models/amazon-bedrock/twelvelabs.marengo-embed-3-0-v1-0/)<br><sub>and 16 regional ids</sub> | ❌ fails | — |
| 🟡 **Mar 30, 2027** · in 118 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`zai.glm-4.7`](https://manifest.build/models/amazon-bedrock/zai.glm-4.7/), [`deepseek.v3.1`](https://manifest.build/models/amazon-bedrock/deepseek.v3.1/), [`deepseek.r1-v1:0`](https://manifest.build/models/amazon-bedrock/deepseek.r1-v1-0/), [+27 more](https://manifest.build/models/amazon-bedrock/)<br><sub>and 240 regional ids</sub> | ❌ fails | — |
| 🟡 **Mar 31, 2027** · in 119 days | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-2.5-flash-native-audio-preview-12-2025`](https://manifest.build/models/gemini-api/gemini-2.5-flash-native-audio-preview-12-2025/) | ❌ fails | `gemini-3.8-live` |

</details>

<details>
<summary><b>April 2027</b>: 22 model ids</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🟡 **Apr 1, 2027** · in 120 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-5.1`](https://manifest.build/models/openai/gpt-5.1/), [`gpt-5.3-codex`](https://manifest.build/models/openai/gpt-5.3-codex/), [`gpt-5.1-2025-11-13`](https://manifest.build/models/openai/gpt-5.1-2025-11-13/) | ❌ fails | `gpt-6-sol` |
| 🟡 **Apr 1, 2027** · in 120 days | [OpenAI](https://manifest.build/models/openai/) | [`gpt-5.4-nano`](https://manifest.build/models/openai/gpt-5.4-nano/), [`gpt-5.4-nano-2026-03-17`](https://manifest.build/models/openai/gpt-5.4-nano-2026-03-17/) | ❌ fails | `gpt-6-luna` |
| 🟡 **Apr 1, 2027** · in 120 days | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`text-embedding-004`](https://manifest.build/models/vertex-ai/text-embedding-004/), [`text-embedding-005`](https://manifest.build/models/vertex-ai/text-embedding-005/), [`text-multilingual-embedding-002`](https://manifest.build/models/vertex-ai/text-multilingual-embedding-002/) | ❌ fails | — |
| 🟡 **Apr 8, 2027** · in 127 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`anthropic.claude-sonnet-4-5-20250929-v1:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-sonnet-4-5-20250929-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |
| 🟡 **Apr 30, 2027** · in 149 days | [Mistral](https://manifest.build/models/mistral/) | [`mistral-large-2512`](https://manifest.build/models/mistral/mistral-large-2512/), [`mistral-medium-3-5`](https://manifest.build/models/mistral/mistral-medium-3-5/) | ❌ fails | Mistral Large 4 |
| 🟡 **Apr 30, 2027** · in 149 days | [Mistral](https://manifest.build/models/mistral/) | [`voxtral-mini-2602`](https://manifest.build/models/mistral/voxtral-mini-2602/) | ❌ fails | Voxtral Mini Transcribe 3 |
| 🟡 **Apr 30, 2027** · in 149 days | [Mistral](https://manifest.build/models/mistral/) | [`voxtral-mini-transcribe-realtime-2602`](https://manifest.build/models/mistral/voxtral-mini-transcribe-realtime-2602/) | ❌ fails | Voxtral Mini Transcribe Realtime 3 |
| 🟡 **Apr 30, 2027** · in 149 days | [Mistral](https://manifest.build/models/mistral/) | [`voxtral-mini-tts-2603`](https://manifest.build/models/mistral/voxtral-mini-tts-2603/) | ❌ fails | Voxtral TTS 3 |

</details>

<details>
<summary><b>May 2027</b>: 10 model ids</summary>

| When | Provider | Model | After that | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| 🟡 **May 7, 2027** · in 156 days | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-3.1-flash-lite`](https://manifest.build/models/gemini-api/gemini-3.1-flash-lite/) | ❌ fails | `gemini-3.5-flash-lite` |
| 🟡 **May 23, 2027** · in 172 days | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`anthropic.claude-opus-4-5-20251101-v1:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-opus-4-5-20251101-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |

</details>

## 🪦 Recently retired

<sub>The last 30 days. Still calling one of these? Your requests fail, or another model answers them.</sub>

| Retired | Provider | Model | Now | Use instead |
| :-- | :-- | :-- | :-- | :-- |
| **Dec 1** · yesterday | [OpenAI](https://manifest.build/models/openai/) | [`gpt-image-1.5`](https://manifest.build/models/openai/gpt-image-1.5/), [`gpt-image-1-mini`](https://manifest.build/models/openai/gpt-image-1-mini/), [`chatgpt-image-latest`](https://manifest.build/models/openai/chatgpt-image-latest/), [+1 more](https://manifest.build/models/openai/) | ❌ fails | `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` |
| **Dec 1** · yesterday | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-2.5-pro`](https://manifest.build/models/gemini-api/gemini-2.5-pro/) | 🔀 redirected | `gemini-3.8-flash` |
| **Dec 1** · yesterday | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-2.5-flash`](https://manifest.build/models/gemini-api/gemini-2.5-flash/) | 🔀 redirected | `gemini-3.5-flash-lite` |
| **Nov 30** · 2 days ago | [Vertex AI](https://manifest.build/models/vertex-ai/) | [`claude-sonnet-4-5`](https://manifest.build/models/vertex-ai/claude-sonnet-4-5/) | ❌ fails | — |
| **Nov 30** · 2 days ago | [Anthropic](https://manifest.build/models/anthropic/) | [`claude-sonnet-4-5`](https://manifest.build/models/anthropic/claude-sonnet-4-5/), [`claude-sonnet-4-5-0`](https://manifest.build/models/anthropic/claude-sonnet-4-5-0/), [`claude-sonnet-4-5-latest`](https://manifest.build/models/anthropic/claude-sonnet-4-5-latest/), [+1 more](https://manifest.build/models/anthropic/) | ❌ fails | `claude-sonnet-5-5` |
| **Nov 30** · 2 days ago | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`twelvelabs.marengo-embed-2-7-v1:0`](https://manifest.build/models/amazon-bedrock/twelvelabs.marengo-embed-2-7-v1-0/)<br><sub>and 8 regional ids</sub> | ❌ fails | — |
| **Nov 26** · 6 days ago | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`ai21.jamba-1-5-mini-v1:0`](https://manifest.build/models/amazon-bedrock/ai21.jamba-1-5-mini-v1-0/), [`ai21.jamba-1-5-large-v1:0`](https://manifest.build/models/amazon-bedrock/ai21.jamba-1-5-large-v1-0/)<br><sub>and 16 regional ids</sub> | ❌ fails | — |
| **Nov 13** · 19 days ago | [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | [`anthropic.claude-3-sonnet-20240229-v1:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-3-sonnet-20240229-v1-0/), [`anthropic.claude-3-5-sonnet-20240620-v1:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-3-5-sonnet-20240620-v1-0/), [`anthropic.claude-3-5-sonnet-20241022-v2:0`](https://manifest.build/models/amazon-bedrock/anthropic.claude-3-5-sonnet-20241022-v2-0/), [+1 more](https://manifest.build/models/amazon-bedrock/)<br><sub>and 32 regional ids</sub> | ❌ fails | — |
| **Nov 6** · 26 days ago | [Gemini API](https://manifest.build/models/gemini-api/) | [`gemini-embedding-2-preview`](https://manifest.build/models/gemini-api/gemini-embedding-2-preview/) | 🔀 redirected | `gemini-embedding-2` |

## 🏢 By provider

| Provider | Next 30 days | Scheduled | Next shutdown | How much notice they give |
| :-- | --: | --: | :-- | :-- |
| [OpenRouter](https://manifest.build/models/openrouter/) | 20 | 22 | Dec 11 | — |
| [OpenAI](https://manifest.build/models/openai/) | 12 | 52 | Dec 11 | OpenAI gives at least 6 months' notice before it shuts down a generally available model. |
| [Together AI](https://manifest.build/models/together-ai/) | 9 | 9 | Dec 9 | — |
| [Azure AI Foundry](https://manifest.build/models/azure-ai-foundry/) | 8 | 128 | Dec 3 | — |
| [Lovable AI Gateway](https://manifest.build/models/lovable-ai-gateway/) | 4 | 10 | Dec 2 | — |
| [Gemini API](https://manifest.build/models/gemini-api/) | 4 | 8 | Dec 3 | Google lists each Gemini model's earliest shutdown day and gives the exact day ahead. |
| [Nebius](https://manifest.build/models/nebius/) | 2 | 2 | Dec 24 | — |
| [Vertex AI](https://manifest.build/models/vertex-ai/) | 1 | 8 | Dec 13 | Google posts Vertex AI retirement dates at least 45 days ahead, never moving them earlier. |
| [DeepInfra](https://manifest.build/models/deepinfra/) | 1 | 1 | Dec 3 | — |
| [Novita AI](https://manifest.build/models/novita-ai/) | 1 | 1 | Dec 6 | — |
| [Amazon Bedrock](https://manifest.build/models/amazon-bedrock/) | — | 333 | Jan 8, 2027 | Amazon Bedrock gives 6 months' or 45 days' notice before a model reaches end of life. |
| [OVHcloud AI Endpoints](https://manifest.build/models/ovhcloud-ai-endpoints/) | — | 10 | Jan 21, 2027 | — |
| [Azure OpenAI](https://manifest.build/models/azure-openai/) | — | 6 | Oct 1, 2027 | Azure sets a model's retirement date at launch and notifies at least 60 days before. |
| [Mistral](https://manifest.build/models/mistral/) | — | 5 | Apr 30, 2027 | Mistral gives 6 months' notice before retiring a GA model, 1 month for others. |
| [Anthropic](https://manifest.build/models/anthropic/) | — | 4 | Jan 22, 2027 | Anthropic gives at least 60 days' notice before retiring a publicly released model. |
| [ElevenLabs](https://manifest.build/models/elevenlabs/) | — | 2 | Jan 31, 2027 | — |

<!-- prettier-ignore-end -->
<!-- board:end -->

## Add the shutdowns to your calendar

Every dated shutdown is an all-day event in one calendar file, rebuilt each time the catalogue changes. Subscribe to it
by URL in Google Calendar ("Other calendars" → "From URL"), Apple Calendar or Outlook:

```text
https://raw.githubusercontent.com/mnfst/model-deprecations/dist/shutdowns.ics
```

## About this catalogue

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

The same files are on this repository's `dist` branch, with `snapshot.json` (everything the pages show),
`schema.json` (the JSON Schema of the YAML files) and `shutdowns.ics` (the calendar).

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
| `catalog.config.yaml`           | Settings: the site's address, what "imminent" means, providers featured or out |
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
npm run build          # writes dist/catalog.json, snapshot.json, schema.json, redirects.json, shutdowns.ics
npm run readme         # rewrites the countdown at the top of this README (a workflow does it every day)
npm run scout:import -- --snapshot <file or URL>   # bring in the scout's data (maintainers)
npm run worker:dev     # the redirects of the old domain, locally
```

## modeldeprecations.dev

The catalogue started at modeldeprecations.dev. Every URL of that site now redirects for good to its page on
manifest.build, through a small Cloudflare Worker in this repository (`src/worker/`).

## License

MIT. Cite a page when you quote it; the providers' own pages remain the authority on their dates.
