---
title: Headless components
description: Compose documentation navigation and content with Foldkit views and typed state.
index: true
---

# Headless components

Fumadocs exposes React hooks and components from its Core package. Effectpress keeps
the same responsibilities headless but expresses them through pure Core helpers,
Foldkit views, and explicit application messages.

| Capability          | Effectpress API                                       |
| ------------------- | ----------------------------------------------------- |
| Breadcrumb context  | `navigationContextForUrl` from `effectpress-core`     |
| Documentation shell | `docsLayout` from `effectpress-ui`                    |
| Landing shell       | `landingLayout` from `effectpress-ui`                 |
| Markdown links      | `renderMarkdown` from `effectpress-ui`                |
| Table of contents   | `CompiledPage.toc` plus `DocsLayoutActions.selectToc` |

There are no React providers or hooks. State stays in the Effect/Foldkit
program, and view functions remain deterministic.

## Package boundary

`effectpress-core` derives serializable navigation state. `effectpress-ui` turns that
state into Foldkit HTML. The `effectpress` runtime owns browser effects such as
scrolling, intersection observation, clipboard access, and URL navigation.
