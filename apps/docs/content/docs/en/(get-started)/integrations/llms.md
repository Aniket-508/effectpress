---
title: LLM output
description: Publish agent-readable page Markdown and complete documentation corpora.
---

# LLM output

## Per-page Markdown

Every page has a sibling `.md` URL and supports Markdown content negotiation.
The page toolbar provides Copy Markdown plus links to the page source, raw
Markdown, Scira AI, ChatGPT, Claude, and Cursor.

## Complete corpora

Builds also emit `llms.txt`, a compact linked index, and `llms-full.txt`, a
complete corpus. Localized projects receive per-locale versions that respect
fallback pages and canonical URLs.

## Discovery

Agents that land on a page's HTML can find both outputs without knowing these
conventions. Each page head links its Markdown version:

```html
<link
  rel="alternate"
  type="text/markdown"
  href="https://docs.example.com/docs/intro.md"
/>
```

`robots.txt` names the corpus in a comment when `site.baseUrl` is set.

## Protect private output

Disable `markdown` or `llms` only when policy requires it. If documentation is
private, protect these routes with the same access controls as page HTML and
search indexes.
