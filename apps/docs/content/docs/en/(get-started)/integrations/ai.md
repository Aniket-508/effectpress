---
title: Ask AI
description: Add a provider-neutral embedded documentation assistant without exposing secrets.
---

# Ask AI

Enable the built-in assistant button with one serializable option:

```ts
export default defineConfig({
  ai: { endpoint: '/api/ai' },
})
```

Generated entry points create the browser client automatically. Fully static
sites can leave `ai` disabled and continue using the Open menu links for ChatGPT,
Claude, Scira AI, Cursor, and Grok.

## Server handler

Keep the API key in a serverless function, Worker, or application server:

```ts
import { createAiHandler, openAiCompatible } from '@foldocs/ai'

export default createAiHandler({
  provider: openAiCompatible({
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'your-model',
  }),
})
```

The same OpenAI-compatible adapter works with Groq, OpenRouter, and self-hosted
compatible endpoints through `baseUrl`.

## Documentation context

Requests contain conversation messages, locale, pathname, and the current page's
title, description, canonical URL, and extracted plain text. Use the optional
`enrich` hook to add local search or vector-retrieved sources before calling the
provider. Responses can include source links that render beneath the answer.

## Agent-readable Markdown

The same content is published as `.md` routes and through `Accept:
text/markdown`. Foldocs preserves the meaning of built-in MDX components when
it downlevels them for agents. Configure `ai.markdownComponents` when a custom
component needs a project-specific plain-Markdown representation:

```ts
export default defineConfig({
  site: { title: 'Acme Docs' },
  ai: {
    endpoint: '/api/ai',
    markdownComponents: {
      Plan: ({ attributes, children }) =>
        `### ${attributes.name ?? 'Plan'}\n\n${children}`,
    },
  },
})
```

Ask AI is optional; WebMCP, discovery manifests, Agent Skills, and content-use
signals are documented under [Agent readability](/en/docs/core/agent-readability).

## Security

Never configure provider credentials in the browser client. Apply normal rate
limits, authentication, abuse controls, and request-size limits at the endpoint.
