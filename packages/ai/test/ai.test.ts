import { Effect } from 'effect'
import { describe, expect, it } from 'vitest'

import {
  AiError,
  type AiStreamEvent,
  createAiClient,
  createAiHandler,
  createSearchRetrievalEnrich,
  openAiCompatible,
} from '../src/index.js'

const collect = async (
  events: AsyncIterable<AiStreamEvent>,
): Promise<ReadonlyArray<AiStreamEvent>> => {
  const collected: AiStreamEvent[] = []
  for await (const event of events) collected.push(event)
  return collected
}

describe('Effectpress AI', () => {
  it('round-trips through a framework-neutral handler', async () => {
    const handler = createAiHandler({
      provider: {
        complete: request =>
          Effect.succeed({
            message: `Answer: ${request.messages.at(-1)?.content ?? ''}`,
            sources: [{ title: 'Guide', url: '/docs/guide' }],
          }),
      },
    })
    const client = createAiClient({
      endpoint: 'https://docs.example.com/api/ai',
      fetch: async (_input, init) =>
        handler(
          new Request('https://docs.example.com/api/ai', {
            ...(init?.method === undefined ? {} : { method: init.method }),
            ...(init?.headers === undefined ? {} : { headers: init.headers }),
            ...(init?.body === undefined ? {} : { body: init.body }),
          }),
        ),
    })
    const result = await Effect.runPromise(
      client.chat({
        messages: [{ role: 'user', content: 'What is Effectpress?' }],
      }),
    )
    expect(result.message).toContain('What is Effectpress?')
    expect(result.sources?.[0]?.url).toBe('/docs/guide')
  })

  it('streams deltas and attaches retrieved sources on the done event', async () => {
    async function* fakeStream(): AsyncGenerator<AiStreamEvent> {
      yield { type: 'delta', content: 'Effectpress is ' }
      yield { type: 'delta', content: 'a documentation framework.' }
      yield { type: 'done' }
    }
    const handler = createAiHandler({
      provider: {
        complete: () =>
          Effect.succeed({
            message: 'Effectpress is a documentation framework.',
          }),
        stream: () => Effect.succeed(fakeStream()),
      },
      enrich: request =>
        Effect.succeed({
          ...request,
          retrieved: [
            {
              title: 'Quick Start',
              url: '/docs',
              content: 'Create a Effectpress application.',
            },
          ],
        }),
    })
    const client = createAiClient({
      endpoint: 'https://docs.example.com/api/ai',
      fetch: async (_input, init) =>
        handler(
          new Request('https://docs.example.com/api/ai', {
            ...(init?.method === undefined ? {} : { method: init.method }),
            ...(init?.headers === undefined ? {} : { headers: init.headers }),
            ...(init?.body === undefined ? {} : { body: init.body }),
          }),
        ),
    })
    const events = await Effect.runPromise(
      client.chatStream!({
        messages: [{ role: 'user', content: 'What is Effectpress?' }],
      }),
    )
    const collected: AiStreamEvent[] = []
    for await (const event of events) collected.push(event)
    expect(collected).toEqual([
      { type: 'delta', content: 'Effectpress is ' },
      { type: 'delta', content: 'a documentation framework.' },
      { type: 'done', sources: [{ title: 'Quick Start', url: '/docs' }] },
    ])
  })

  it('merges retrieved sections into the retrieved field via createSearchRetrievalEnrich', async () => {
    const searchIndex = [
      {
        id: 'en/docs.mdx',
        url: '/en/docs',
        title: 'Quick Start',
        pageTitle: 'Quick Start',
        breadcrumbs: ['Framework'],
        description: 'Create a Effectpress application.',
        content: 'Create a Effectpress application and start authoring docs.',
        locale: 'en',
      },
    ]
    const enrich = createSearchRetrievalEnrich({
      searchIndexUrls: { en: 'https://docs.example.com/en/search-index.json' },
      fetch: async () =>
        new Response(JSON.stringify(searchIndex), { status: 200 }),
    })
    const enriched = await Effect.runPromise(
      enrich({
        messages: [
          { role: 'user', content: 'How do I create an application?' },
        ],
        locale: 'en',
      }),
    )
    expect(enriched.retrieved?.[0]?.url).toBe('/en/docs')
    expect(enriched.retrieved?.[0]?.breadcrumbs).toEqual(['Framework'])
  })

  it('retries a failed search index and retrieves the full section content', async () => {
    const content = `${'Install the CLI globally. '.repeat(20)}Run effectpress audit.`
    let attempts = 0
    const enrich = createSearchRetrievalEnrich({
      searchIndexUrls: { en: 'https://docs.example.com/search-index.json' },
      fetch: async () => {
        attempts += 1
        return attempts === 1
          ? new Response('unavailable', { status: 503 })
          : Response.json([
              {
                id: 'cli#install',
                url: '/cli#install',
                title: 'Install',
                type: 'section',
                pageTitle: 'CLI',
                description: 'Short summary.',
                content,
              },
            ])
      },
    })
    const request = {
      messages: [{ role: 'user' as const, content: 'install the CLI' }],
      locale: 'fr',
    }
    await expect(Effect.runPromise(enrich(request))).rejects.toThrow('503')
    const enriched = await Effect.runPromise(enrich(request))
    expect(enriched.retrieved).toEqual([
      expect.objectContaining({
        title: 'CLI: Install',
        url: '/cli#install',
        content,
      }),
    ])
  })

  it('parses provider chunks split mid-event and cites retrieved sections', async () => {
    const payload =
      'data: {"choices":[{"delta":{"content":"Héllo"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":" there"}}]}'
    const bytes = new TextEncoder().encode(payload)
    const provider = openAiCompatible({
      apiKey: 'test',
      model: 'test',
      fetch: async (_input, init) => {
        expect(JSON.parse(String(init?.body))).toMatchObject({ stream: true })
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller) {
              for (let index = 0; index < bytes.length; index += 5)
                controller.enqueue(bytes.slice(index, index + 5))
              controller.close()
            },
          }),
        )
      },
    })
    const events = await Effect.runPromise(
      provider.stream!({
        messages: [{ role: 'user', content: 'Hi' }],
        retrieved: [{ title: 'Guide', url: '/guide', content: 'Guide.' }],
      }),
    )
    expect(await collect(events)).toEqual([
      { type: 'delta', content: 'Héllo' },
      { type: 'delta', content: ' there' },
      { type: 'done', sources: [{ title: 'Guide', url: '/guide' }] },
    ])
  })

  it('falls back to a single delta for JSON endpoints', async () => {
    const client = createAiClient({
      endpoint: 'https://docs.example.com/api/ai',
      fetch: async () => Response.json({ message: 'Hello.' }),
    })
    const events = await Effect.runPromise(client.chatStream!({ messages: [] }))
    expect(await collect(events)).toEqual([
      { type: 'delta', content: 'Hello.' },
      { type: 'done' },
    ])
  })

  it('rejects a stream that closes before the done event', async () => {
    const client = createAiClient({
      endpoint: 'https://docs.example.com/api/ai',
      fetch: async () =>
        new Response('data: {"type":"delta","content":"Par"}\n\n', {
          headers: { 'content-type': 'text/event-stream' },
        }),
    })
    const events = await Effect.runPromise(client.chatStream!({ messages: [] }))
    await expect(collect(events)).rejects.toThrow('before finishing')
  })

  it('reports a provider that fails to start streaming', async () => {
    const handler = createAiHandler({
      provider: {
        complete: () => Effect.succeed({ message: '' }),
        stream: () => Effect.fail(new AiError({ message: 'Rate limited.' })),
      },
    })
    const response = await handler(
      new Request('https://docs.example.com/api/ai', {
        method: 'POST',
        body: JSON.stringify({ messages: [], stream: true }),
      }),
    )
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Rate limited.' })
  })
})
