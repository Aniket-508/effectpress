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
import { createAiHandler, openAiCompatible } from '@effectpress/ai'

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
title, description, canonical URL, and extracted plain text.

Add `createSearchRetrievalEnrich` so the assistant can also answer from the rest
of the site. It searches the same per-locale `search-index.json` that powers the
search box and adds the best matching sections to the prompt:

```ts
import {
  createAiHandler,
  createSearchRetrievalEnrich,
  openAiCompatible,
} from '@effectpress/ai'

export default createAiHandler({
  provider: openAiCompatible({
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'your-model',
  }),
  enrich: createSearchRetrievalEnrich({
    searchIndexUrls: {
      en: 'https://docs.example.com/en/search-index.json',
      es: 'https://docs.example.com/es/search-index.json',
    },
  }),
})
```

Use absolute URLs, because the handler runs on the server. Sites without i18n
publish a single `/search-index.json`. A locale without an entry uses the first
URL. `limit` sets the number of sections and defaults to 4. Keep
`search.staticIndex` enabled, otherwise the index is not published.

## Citations

Retrieved sections are returned as `sources` and render as links beneath the
answer. A custom `enrich` hook gets the same behavior by setting `retrieved` on
the request, for example with results from a vector database.

## Streaming

The assistant panel shows the answer as it is generated. `openAiCompatible`
streams by default. A custom provider can add an optional `stream` method that
returns an async iterable of `delta` events followed by one `done` event.
Providers without it, and endpoints that return plain JSON, still work: the
answer appears when it is complete.

## Security

Never configure provider credentials in the browser client. Apply normal rate
limits, authentication, abuse controls, and request-size limits at the endpoint.
