## Unreleased

### Own the prebuilt UI styles

Publish the Foldocs theme, typography fallback, and component preset from
`foldocs-ui/css`. Keep `@foldocs/tailwind` focused on its Tailwind plugin, in
parity with the Fumadocs package boundary.

### Match the Fumadocs callout title primitive

Render callout titles as medium-weight paragraphs so global strong-text rules
cannot override the component weight.

### Consolidate document actions in the title bar

Add a compact Copy page control, nested Markdown, GitHub, chat, MCP, PDF, and
EPUB actions, icon-only adjacent-page navigation, and a default page feedback
block. Keep the descriptive previous/next pager at the end of documents.
Use Foldkit's managed menu backdrop for outside-click dismissal, keep nested
menus mutually exclusive with hover and click/touch access, and omit unavailable
title-bar navigation buttons without reserving empty space.
Allow desktop nested action panels to escape Foldkit's anchored root-menu
overflow while retaining a scrollable mobile menu.

### Add Blume authoring aliases

Render `CardGroup`, accordion items, tree aliases, color rows, code groups,
frames, icons, and badges as deterministic accessible HTML. Keep aliases on the
canonical Fumadocs-compatible Foldocs component markup instead of layering a
second visual theme.

## foldocs-ui@0.1.2

### Complete the production documentation surface

Polish the documentation UI, generated templates, and English/Spanish content.
Add complete route metadata, static Open Graph images, Schema.org JSON-LD,
canonical and alternate links, robots output, and richer sitemaps. Ship typed
content collections, source loaders, reusable MDX includes, synchronized
TypeScript/JavaScript examples, structured search, provider adapters, OpenAPI
and AsyncAPI playgrounds, media components, an Effect-native AI integration,
expanded translations, and the `add`, `tree`, and `preview` CLI workflows.
Document every public npm package with package-specific installation, usage,
documentation, and license information, and expose concise package descriptions
in npm registry metadata.

## foldocs-ui@0.1.1

### Improve documentation UI and SEO

Polish outline controls, theme toggles, sidebar spacing, tooltips, source links, generated templates, and English/Spanish documentation parity. Add configurable route metadata, static Open Graph images, JSON-LD, canonical and alternate links, robots output, and richer sitemaps.

## foldocs-ui@0.1.0

### Initial public release

Ship the Foldkit-native documentation framework, application generator, UI,
content pipeline, local search, Vite integration, and authoring tools.
