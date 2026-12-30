---
title: Comparisons
description: Decide when Effectpress is a better fit than a React-first documentation stack.
icon: scale
---

# Comparisons

## Blume compatibility review

Effectpress was audited against `haydenbleasel/blume` 1.3.1 at upstream commit
`2e231bc89b117924175d2c57b3e42a63ccdc26fb`. The goal is feature parity at the
published-document boundary while retaining Effectpress' Foldkit, Effect, and Vite
architecture; configuration and component implementations are not drop-in
Blume internals.

| Blume surface                 | Effectpress equivalent                                         |
| ----------------------------- | -------------------------------------------------------------- |
| Raw Markdown and `llms.txt`   | `.md` routes, content negotiation, token header, LLM indexes   |
| Agent readability             | Default manifest, homepage discovery links, content-use policy |
| WebMCP                        | Read-only `search_docs`, `get_page`, and `list_pages` tools    |
| Agent Skills                  | Discovery v0.2.0 index, deterministic archives, SHA-256        |
| Web Bot Auth                  | Validated public JWK directory and registered media type       |
| MCP discovery and API catalog | Discovery JSON, SEP-2127 card, and RFC 9727 catalog            |
| GitHub Releases source        | `githubReleases` content adapter                               |
| Redirect rules                | Typed custom rules plus locale redirects                       |
| Audit and eval workflows      | `effectpress audit` and `effectpress eval` CLI commands        |
| Rich MDX components           | Blume aliases and semantic agent-Markdown downleveling         |

The normal workflows remain intentionally native: `pnpm create effectpress`
creates owned Vite source, source adapters synchronize during builds, and
`effectpress customize` exposes stable customization files. These cover the roles
of Blume's init, sync, and eject workflows without emulating its Astro project
generator.

## Shared documentation experience

Effectpress shares the authoring experience people expect from Fumadocs: filesystem
content, ordered page trees, polished layouts, local or hosted search, Markdown
endpoints, and LLM output. Its architectural boundary is different.

## Architectural differences

| Concern             | Effectpress                         | React-first docs frameworks           |
| ------------------- | ----------------------------------- | ------------------------------------- |
| Application runtime | Foldkit and Effect                  | React and framework-specific runtime  |
| Standard Markdown   | `@foldkit/markdown` typed AST       | Unified/MDX pipelines                 |
| Interactive state   | Typed Model and Message             | Component-local hooks                 |
| Static output       | Built-in deterministic prerender    | Framework adapter or server rendering |
| Search              | Effect interface with local default | Provider-specific integrations        |

## Choose the right stack

Choose Effectpress when the documentation belongs beside a Foldkit application, when
Effect is already part of the system, or when deterministic content and static
deployment are important. Choose another stack when React component compatibility
is a primary requirement.
