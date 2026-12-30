import { Data, Effect, Schema } from 'effect'

import type { SearchClient } from '@effectpress/search'

export type AiRole = 'user' | 'assistant'

export interface AiMessage {
  readonly role: AiRole
  readonly content: string
}

export interface AiSource {
  readonly title: string
  readonly url: string
}

/** A retrieved documentation section merged into the prompt. */
export interface AiRetrievedSection extends AiSource {
  readonly breadcrumbs?: ReadonlyArray<string>
  readonly content: string
}

export interface AiChatRequest {
  readonly messages: ReadonlyArray<AiMessage>
  readonly locale?: string
  readonly pathname?: string
  readonly page?: Readonly<{
    title: string
    description?: string
    content: string
    url: string
  }>
  /** Sections an `enrich` hook has retrieved from the search index for this turn. */
  readonly retrieved?: ReadonlyArray<AiRetrievedSection>
  /** Requests a Server-Sent Events response from `createAiHandler`. */
  readonly stream?: boolean
}

export interface AiChatResponse {
  readonly message: string
  readonly sources?: ReadonlyArray<AiSource>
}

/** One chunk of a streamed reply: an incremental token, or the terminal event carrying citations. */
export type AiStreamEvent =
  | { readonly type: 'delta'; readonly content: string }
  | { readonly type: 'done'; readonly sources?: ReadonlyArray<AiSource> }

export class AiError extends Data.TaggedError('AiError')<{
  readonly message: string
  readonly cause?: unknown
}> {}

export interface AiClient {
  readonly chat: (
    request: AiChatRequest,
  ) => Effect.Effect<AiChatResponse, AiError>
  /** Streams the reply as it is generated. Endpoints that answer with plain JSON produce a single delta. */
  readonly chatStream?: (
    request: AiChatRequest,
  ) => Effect.Effect<AsyncIterable<AiStreamEvent>, AiError>
}

export interface AiClientOptions {
  readonly endpoint: string
  readonly headers?: Readonly<Record<string, string>>
  readonly fetch?: typeof globalThis.fetch
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const sourceFromUnknown = (value: unknown): AiSource | undefined =>
  isRecord(value) &&
  typeof value.title === 'string' &&
  typeof value.url === 'string'
    ? { title: value.title, url: value.url }
    : undefined

const sourcesFromUnknown = (
  value: unknown,
): ReadonlyArray<AiSource> | undefined => {
  if (!Array.isArray(value)) return undefined
  const sources = value.flatMap(source => {
    const decoded = sourceFromUnknown(source)
    return decoded === undefined ? [] : [decoded]
  })
  return sources.length === 0 ? undefined : sources
}

const responseFromUnknown = (value: unknown): AiChatResponse => {
  if (!isRecord(value) || typeof value.message !== 'string')
    throw new TypeError('AI endpoint response requires a message string.')
  const sources = sourcesFromUnknown(value.sources)
  return {
    message: value.message,
    ...(sources === undefined ? {} : { sources }),
  }
}

/** Reads `data:` payloads from a Server-Sent Events `Response`. */
const readSseData = async function* (
  response: Response,
): AsyncGenerator<string> {
  const reader = response.body?.getReader()
  if (reader === undefined) return
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      buffer += done
        ? decoder.decode()
        : decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = done ? '' : (lines.pop() ?? '')
      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed.startsWith('data:')) yield trimmed.slice(5).trim()
      }
      if (done) return
    }
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}

/** Aborts the request when the consumer stops early, even while a read is pending. */
const abortable = (
  events: AsyncGenerator<AiStreamEvent>,
  controller: AbortController,
): AsyncIterable<AiStreamEvent> => ({
  [Symbol.asyncIterator]: () => ({
    next: () => events.next(),
    return: async () => {
      controller.abort()
      return { done: true, value: undefined }
    },
  }),
})

/** Browser client for a server-side Effectpress AI endpoint. */
export const createAiClient = (options: AiClientOptions): AiClient => ({
  chat: request =>
    Effect.tryPromise({
      try: async () => {
        const response = await (options.fetch ?? globalThis.fetch)(
          options.endpoint,
          {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              ...options.headers,
            },
            body: JSON.stringify(request),
          },
        )
        if (!response.ok)
          throw new Error(
            `AI endpoint returned ${String(response.status)} ${response.statusText}.`,
          )
        return responseFromUnknown(await response.json())
      },
      catch: cause =>
        new AiError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause,
        }),
    }),
  chatStream: request =>
    Effect.tryPromise({
      try: async () => {
        const controller = new AbortController()
        const response = await (options.fetch ?? globalThis.fetch)(
          options.endpoint,
          {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              accept: 'text/event-stream',
              ...options.headers,
            },
            body: JSON.stringify({ ...request, stream: true }),
            signal: controller.signal,
          },
        )
        if (!response.ok)
          throw new Error(
            `AI endpoint returned ${String(response.status)} ${response.statusText}.`,
          )
        async function* events(): AsyncGenerator<AiStreamEvent> {
          if (
            !response.headers.get('content-type')?.includes('text/event-stream')
          ) {
            const { message, sources } = responseFromUnknown(
              await response.json(),
            )
            yield { type: 'delta', content: message }
            yield {
              type: 'done',
              ...(sources === undefined ? {} : { sources }),
            }
            return
          }
          for await (const data of readSseData(response)) {
            const value: unknown = JSON.parse(data)
            if (!isRecord(value)) continue
            if (value.type === 'delta' && typeof value.content === 'string')
              yield { type: 'delta', content: value.content }
            else if (value.type === 'done') {
              const sources = sourcesFromUnknown(value.sources)
              yield {
                type: 'done',
                ...(sources === undefined ? {} : { sources }),
              }
              return
            }
          }
          throw new Error('AI endpoint closed the stream before finishing.')
        }
        return abortable(events(), controller)
      },
      catch: cause =>
        new AiError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause,
        }),
    }),
})

export interface AiProvider {
  readonly complete: (
    request: AiChatRequest,
  ) => Effect.Effect<AiChatResponse, AiError>
  /** Optional streaming completion. Providers without native streaming can omit this. */
  readonly stream?: (
    request: AiChatRequest,
  ) => Effect.Effect<AsyncIterable<AiStreamEvent>, AiError>
}

export interface OpenAiCompatibleOptions {
  readonly apiKey: string
  readonly model: string
  readonly baseUrl?: string
  readonly systemPrompt?: string
  readonly headers?: Readonly<Record<string, string>>
  readonly fetch?: typeof globalThis.fetch
}

/** Renders the current page and any retrieved sections into the system prompt. */
const promptContext = (request: AiChatRequest): string =>
  [
    request.page === undefined
      ? undefined
      : [
          `Documentation page: ${request.page.title}`,
          request.page.description ?? '',
          `URL: ${request.page.url}`,
          request.page.content,
        ]
          .filter(Boolean)
          .join('\n\n'),
    request.retrieved === undefined || request.retrieved.length === 0
      ? undefined
      : [
          'Related documentation sections retrieved for this question:',
          ...request.retrieved.map(section =>
            [
              `### ${section.title}${
                section.breadcrumbs === undefined ||
                section.breadcrumbs.length === 0
                  ? ''
                  : ` (${section.breadcrumbs.join(' > ')})`
              }`,
              `URL: ${section.url}`,
              section.content,
            ].join('\n'),
          ),
        ].join('\n\n'),
  ]
    .filter((value): value is string => value !== undefined && value.length > 0)
    .join('\n\n')

const openAiRequestBody = (
  options: OpenAiCompatibleOptions,
  request: AiChatRequest,
  stream: boolean,
): string => {
  const system = [
    options.systemPrompt ??
      'Answer using the supplied documentation. Say when the documentation does not contain the answer. Cite the URL of any section you rely on.',
    promptContext(request),
  ]
    .filter(Boolean)
    .join('\n\n')
  return JSON.stringify({
    model: options.model,
    stream,
    messages: [{ role: 'system', content: system }, ...request.messages],
  })
}

const openAiUrl = (options: OpenAiCompatibleOptions): string =>
  `${(options.baseUrl ?? 'https://api.openai.com/v1').replace(/\/+$/u, '')}/chat/completions`

const openAiHeaders = (
  options: OpenAiCompatibleOptions,
): Record<string, string> => ({
  authorization: `Bearer ${options.apiKey}`,
  'content-type': 'application/json',
  ...options.headers,
})

/** Sources cited by the retrieval step, deduplicated by URL. */
const retrievedSources = (
  request: AiChatRequest,
): ReadonlyArray<AiSource> | undefined => {
  if (request.retrieved === undefined || request.retrieved.length === 0)
    return undefined
  return request.retrieved.map(({ title, url }) => ({ title, url }))
}

/** Server-side adapter for OpenAI, Groq, OpenRouter, and compatible APIs. */
export const openAiCompatible = (
  options: OpenAiCompatibleOptions,
): AiProvider => ({
  complete: request =>
    Effect.tryPromise({
      try: async () => {
        const response = await (options.fetch ?? globalThis.fetch)(
          openAiUrl(options),
          {
            method: 'POST',
            headers: openAiHeaders(options),
            body: openAiRequestBody(options, request, false),
          },
        )
        if (!response.ok)
          throw new Error(
            `AI provider returned ${String(response.status)} ${response.statusText}.`,
          )
        const value: unknown = await response.json()
        const record = isRecord(value) ? value : {}
        const choices = Array.isArray(record.choices) ? record.choices : []
        const choice = isRecord(choices[0]) ? choices[0] : {}
        const message = isRecord(choice.message) ? choice.message : {}
        if (typeof message.content !== 'string')
          throw new TypeError('AI provider returned no message content.')
        const sources = retrievedSources(request)
        return {
          message: message.content,
          ...(sources === undefined ? {} : { sources }),
        }
      },
      catch: cause =>
        new AiError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause,
        }),
    }),
  stream: request =>
    Effect.tryPromise({
      try: async () => {
        const controller = new AbortController()
        const response = await (options.fetch ?? globalThis.fetch)(
          openAiUrl(options),
          {
            method: 'POST',
            headers: openAiHeaders(options),
            body: openAiRequestBody(options, request, true),
            signal: controller.signal,
          },
        )
        if (!response.ok)
          throw new Error(
            `AI provider returned ${String(response.status)} ${response.statusText}.`,
          )
        const sources = retrievedSources(request)
        async function* events(): AsyncGenerator<AiStreamEvent> {
          for await (const data of readSseData(response)) {
            if (data === '[DONE]') break
            const value: unknown = JSON.parse(data)
            const record = isRecord(value) ? value : {}
            const choices = Array.isArray(record.choices) ? record.choices : []
            const choice = isRecord(choices[0]) ? choices[0] : {}
            const delta = isRecord(choice.delta) ? choice.delta : {}
            if (typeof delta.content === 'string' && delta.content.length > 0)
              yield { type: 'delta', content: delta.content }
          }
          yield { type: 'done', ...(sources === undefined ? {} : { sources }) }
        }
        return abortable(events(), controller)
      },
      catch: cause =>
        new AiError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause,
        }),
    }),
})

export interface AiHandlerOptions {
  readonly provider: AiProvider
  readonly corsOrigin?: string
  readonly enrich?: (
    request: AiChatRequest,
  ) => Effect.Effect<AiChatRequest, AiError>
}

const requestFromUnknown = (value: unknown): AiChatRequest => {
  if (!isRecord(value) || !Array.isArray(value.messages))
    throw new TypeError('AI request requires a messages array.')
  const messages: AiMessage[] = value.messages.flatMap(message =>
    isRecord(message) &&
    (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string'
      ? [{ role: message.role as AiRole, content: message.content }]
      : [],
  )
  if (messages.length !== value.messages.length)
    throw new TypeError('AI request contains an invalid message.')
  return {
    messages,
    ...(typeof value.locale === 'string' ? { locale: value.locale } : {}),
    ...(typeof value.pathname === 'string' ? { pathname: value.pathname } : {}),
    ...(typeof value.stream === 'boolean' ? { stream: value.stream } : {}),
    ...(isRecord(value.page) &&
    typeof value.page.title === 'string' &&
    typeof value.page.content === 'string' &&
    typeof value.page.url === 'string'
      ? {
          page: {
            title: value.page.title,
            content: value.page.content,
            url: value.page.url,
            ...(typeof value.page.description === 'string'
              ? { description: value.page.description }
              : {}),
          },
        }
      : {}),
  }
}

/** Merges provider-reported and retrieved sources, deduplicated by URL, provider first. */
const mergeSources = (
  provided: ReadonlyArray<AiSource> | undefined,
  retrieved: ReadonlyArray<AiRetrievedSection> | undefined,
): ReadonlyArray<AiSource> | undefined => {
  const seen = new Set<string>()
  const merged: AiSource[] = []
  for (const source of [
    ...(provided ?? []),
    ...(retrieved ?? []).map(({ title, url }) => ({ title, url })),
  ]) {
    if (seen.has(source.url)) continue
    seen.add(source.url)
    merged.push(source)
  }
  return merged.length === 0 ? undefined : merged
}

const sseHeaders = (
  corsOrigin: string | undefined,
): Record<string, string> => ({
  'content-type': 'text/event-stream',
  'cache-control': 'no-cache',
  connection: 'keep-alive',
  ...(corsOrigin === undefined
    ? {}
    : { 'access-control-allow-origin': corsOrigin }),
})

const streamingResponse = async (
  stream: NonNullable<AiProvider['stream']>,
  request: AiChatRequest,
  corsOrigin: string | undefined,
): Promise<Response> => {
  const events = await Effect.runPromise(stream(request))
  const iterator = events[Symbol.asyncIterator]()
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const next = await iterator.next()
      if (next.done === true) {
        controller.close()
        return
      }
      const sources =
        next.value.type === 'done'
          ? mergeSources(next.value.sources, request.retrieved)
          : undefined
      const event: AiStreamEvent =
        next.value.type === 'done'
          ? { type: 'done', ...(sources === undefined ? {} : { sources }) }
          : next.value
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))
    },
    async cancel() {
      await iterator.return?.()
    },
  })
  return new Response(body, { headers: sseHeaders(corsOrigin) })
}

/** Framework-neutral POST handler. Keep provider credentials on the server. */
export const createAiHandler =
  (options: AiHandlerOptions) =>
  async (request: Request): Promise<Response> => {
    const headers = {
      'content-type': 'application/json',
      ...(options.corsOrigin === undefined
        ? {}
        : { 'access-control-allow-origin': options.corsOrigin }),
    }
    if (request.method === 'OPTIONS')
      return new Response(null, {
        status: 204,
        headers: {
          ...headers,
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'content-type',
        },
      })
    if (request.method !== 'POST')
      return Response.json(
        { error: 'Method not allowed.' },
        { status: 405, headers },
      )
    try {
      const decoded = requestFromUnknown(await request.json())
      const enriched =
        options.enrich === undefined
          ? decoded
          : await Effect.runPromise(options.enrich(decoded))
      if (enriched.stream === true && options.provider.stream !== undefined)
        return await streamingResponse(
          options.provider.stream,
          enriched,
          options.corsOrigin,
        )
      const result = await Effect.runPromise(
        options.provider.complete(enriched),
      )
      const sources = mergeSources(result.sources, enriched.retrieved)
      return Response.json(
        {
          message: result.message,
          ...(sources === undefined ? {} : { sources }),
        },
        { headers },
      )
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : String(error) },
        { status: 400, headers },
      )
    }
  }

export interface SearchRetrievalOptions {
  /** Absolute `search-index.json` URL for each locale. The first entry is the fallback. */
  readonly searchIndexUrls: Readonly<Record<string, string>>
  /** Maximum retrieved sections merged into the prompt. Default: 4. */
  readonly limit?: number
  readonly fetch?: typeof globalThis.fetch
}

const maximumSectionLength = 2_000

interface RetrievalIndex {
  readonly client: SearchClient
  readonly contents: ReadonlyMap<string, string>
}

/**
 * Creates an `enrich` hook that queries the published search index and adds the
 * best matching sections to the prompt and to the response citations.
 */
export const createSearchRetrievalEnrich = (
  options: SearchRetrievalOptions,
): ((request: AiChatRequest) => Effect.Effect<AiChatRequest, AiError>) => {
  const indexes = new Map<string, Promise<RetrievalIndex>>()

  const loadIndex = async (url: string): Promise<RetrievalIndex> => {
    const [{ SearchDocument }, { createOramaSearchClient }] = await Promise.all(
      [import('@effectpress/search'), import('@effectpress/search-orama')],
    )
    const response = await (options.fetch ?? globalThis.fetch)(url)
    if (!response.ok)
      throw new Error(
        `Search index returned ${String(response.status)} ${response.statusText}.`,
      )
    const documents = Schema.decodeUnknownSync(Schema.Array(SearchDocument))(
      await response.json(),
    )
    return {
      client: createOramaSearchClient(documents, { tolerance: 0 }),
      contents: new Map(documents.map(({ id, content }) => [id, content])),
    }
  }

  const indexFor = (
    locale: string | undefined,
  ): Promise<RetrievalIndex> | undefined => {
    const url =
      (locale === undefined ? undefined : options.searchIndexUrls[locale]) ??
      Object.values(options.searchIndexUrls)[0]
    if (url === undefined) return undefined
    const cached = indexes.get(url)
    if (cached !== undefined) return cached
    const index = loadIndex(url)
    indexes.set(url, index)
    index.catch(() => indexes.delete(url))
    return index
  }

  return request =>
    Effect.tryPromise({
      try: async () => {
        const query = request.messages.findLast(
          message => message.role === 'user',
        )?.content
        if (query === undefined || query.trim().length === 0) return request
        const index = await indexFor(request.locale)
        if (index === undefined) return request
        const results = await Effect.runPromise(
          index.client.search(query, { limit: options.limit ?? 4 }),
        )
        if (results.length === 0) return request
        return {
          ...request,
          retrieved: results.map(result => ({
            title:
              result.pageTitle === undefined ||
              result.pageTitle === result.title
                ? result.title
                : `${result.pageTitle}: ${result.title}`,
            url: result.url,
            ...(result.breadcrumbs === undefined
              ? {}
              : { breadcrumbs: result.breadcrumbs }),
            content: (index.contents.get(result.id) ?? result.excerpt).slice(
              0,
              maximumSectionLength,
            ),
          })),
        }
      },
      catch: cause =>
        new AiError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause,
        }),
    })
}
