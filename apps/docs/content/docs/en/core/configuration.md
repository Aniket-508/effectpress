---
title: Configuration
description: Decode and resolve a Effectpress application configuration.
---

# Configuration

`defineConfig` validates site, route, locale, search, landing, and layout
settings with Effect Schema. Resolution supplies defaults so the running
program does not branch on partially defined configuration.

```ts
import { defineConfig } from 'effectpress'

export default defineConfig({
  site: {
    title: 'My docs',
    baseUrl: 'https://docs.example.com',
  },
  basePath: '/docs',
  layout: { preset: 'docs' },
  seo: {
    author: { type: 'Person', name: 'Ada', url: 'https://example.com/ada' },
    publisher: { name: 'Acme', url: 'https://example.com' },
  },
})
```

## Search metadata and structured data

The resolved `seo` configuration controls the page-title template, author,
publisher, Twitter accounts, crawler directives, and JSON-LD. Production pages
receive route-specific canonical URLs, locale alternates, Open Graph and Twitter
images, Schema.org `WebSite`, `WebPage`, `Article`/`TechArticle`, `ImageObject`, and
`BreadcrumbList` nodes. Effectpress also emits `robots.txt` and sitemap `lastmod`
values when `site.baseUrl` and `sitemap` are enabled.

## Site icons

`site.icons` maps frontmatter or `meta.json` icon names to trusted SVG strings.
Without an override, Effectpress resolves supported names from its tree-shaken
Lucide registry.

## Build outputs

Markdown mirrors, `llms.txt`, `llms-full.txt`, `robots.txt`, and
`agent-readability.json` are enabled by default. Disable an output explicitly
when a deployment should not publish it:

```ts
export default defineConfig({
  markdown: true,
  llms: { enabled: true },
  headers: true,
  redirects: [
    { from: '/old-guide', to: '/docs/new-guide' },
    { from: '/temporary', to: '/docs/preview', status: 307 },
  ],
  seo: {
    robots: { enabled: true },
    agentReadability: true,
    contentSignals: { search: true, aiInput: true, aiTrain: false },
  },
})
```

`headers` emits a `_headers` file with security and cache headers; discovery
features also emit the file when they need media types or homepage `Link`
relations. A `redirects` array emits normalized Netlify-style `_redirects`
rules, while `redirects: true` retains the locale-aware rules. Duplicate
sources fail configuration validation. The legacy `agentManifest` boolean is
still accepted as an explicit override for `seo.agentReadability`.

Read [Agent readability](/en/docs/core/agent-readability) for WebMCP, Agent
Skills, Web Bot Auth, Content-Signal policy, MCP discovery, and the API catalog.

## Agent-facing MDX

Built-in interactive components are converted to useful plain Markdown for
`.md` routes and `llms-full.txt`: steps become numbered lists, tabs and
accordions keep their labels, type tables become GFM tables, and embeds become
links. Add a serializer for a project-specific component:

```ts
export default defineConfig({
  site: { title: 'Acme Docs' },
  ai: {
    markdownComponents: {
      ReleaseStatus: ({ attributes, children, frontmatter }) =>
        `**${attributes.label ?? frontmatter.title}:** ${children}`,
    },
  },
})
```

Return `null` to fall back to the component's textual children. Serializers run
at build time and receive attributes, serialized children, and page
frontmatter.

## Fonts and images

Font families are applied through the `--fd-font-sans` and `--fd-font-mono`
variables. Image optimization can be enabled for static image assets:

```ts
export default defineConfig({
  fonts: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  images: {
    optimize: true,
    formats: ['webp', 'avif'],
    sizes: [640, 1024, 1536],
  },
})
```

Optimized images are resized without enlargement and emitted as WebP assets.

## Full reference

This page covers the settings authors reach for most often. For the complete,
generated shape of every field, its type, and its default, read the
[`EffectpressConfig`](/en/docs/typescript/effectpress-config) and
[`ResolvedEffectpressConfig`](/en/docs/typescript/resolved-effectpress-config)
reference pages, generated directly from `packages/core/src/config.ts` on
every build.

## Analytics and comments

Analytics and comments are opt-in integrations. Set `false` to disable either
feature, or provide the provider-specific settings:

```ts
export default defineConfig({
  analytics: {
    provider: 'plausible',
    domain: 'docs.example.com',
  },
  comments: {
    provider: 'giscus',
    repo: 'acme/docs',
    repoId: 'R_kgDOExample',
    category: 'Documentation',
    categoryId: 'DIC_kwDOExample',
  },
})
```

Supported analytics providers are `vercel`, `plausible`, `umami`, `posthog`,
and `ga4`. Comments support `giscus` and `utterances`; configure the provider's
repository identifiers before enabling it in production.

## Resolved values

Use the resolved configuration exposed by the generated application. It
contains normalized paths, complete interface translations, locale directions,
landing defaults, and the active layout preset.

## Validation errors

Configuration decoding reports the field path and expected value before the
application starts. Invalid locale, URL, layout, or content settings cannot
silently reach production.

## Full reference

This page covers the settings authors reach for most often. The generated
[`EffectpressConfig`](/en/docs/typescript/effectpress-config) and
[`ResolvedEffectpressConfig`](/en/docs/typescript/resolved-effectpress-config)
pages list every field and its type. They are rebuilt from the source on every
docs build.
