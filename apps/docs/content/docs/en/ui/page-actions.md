---
title: Page actions and navigation
description: Copy, open, connect, export, and move between documentation pages from the title bar.
---

# Page actions and navigation

Every document places its actions at the right edge of the title. **Copy page**
and the page-options chevron form one split control, followed by icon-only
previous and next links. The straight arrow buttons keep the title bar compact,
while adjacent-page titles remain available as accessible labels and native
tooltips.

## Page options

The menu groups related actions instead of rendering a long action row:

- **View as Markdown** opens the generated `.md` mirror.
- **Edit on GitHub** appears when `site.githubUrl` can be mapped to the source file.
- **Open in Chat** provides v0, Cursor, ChatGPT, Claude, Perplexity, Gemini,
  Grok, and Scira AI links with the absolute Markdown URL in the prompt.
- **Connect to MCP** appears when `ai.mcp.enabled` is true.
- **Export** prints the page to PDF or downloads the current page as EPUB 3.

The items form one continuous list without section dividers. Provider icons
match the corresponding tools, while **Copy page** remains exclusively in the
split control outside the menu.

The page-options menu uses Foldkit's managed menu backdrop, so clicking outside
the menu or pressing Escape closes it. **Open in Chat**, **Connect to MCP**, and
**Export** are mutually exclusive nested menus: pointer users can open them on
hover, while click, touch, and keyboard selection remain available. Opening one
nested menu closes the previously active one.

```ts title="effectpress.config.ts"
export default defineConfig({
  site: {
    title: 'Acme Docs',
    baseUrl: 'https://docs.acme.example',
    githubUrl: 'https://github.com/acme/docs',
    githubContentPath: 'apps/docs/content/docs',
  },
  markdown: true,
  ai: {
    mcp: { enabled: true, name: 'Acme Docs', route: '/mcp' },
  },
})
```

**Copy page** always copies the raw Markdown representation, even though the
shorter label keeps the title bar compact. PDF export uses the browser print
dialog and the print stylesheet. EPUB export packages a cleaned copy of the
rendered page into a one-page EPUB file in the browser.

At the end of the article, Effectpress renders page feedback first, followed by the
last-updated date and the full previous/next pager. The site footer remains the
final element on the page. The compact title-bar arrows and the descriptive
footer pager are both available.
When a previous or next page does not exist, its compact title-bar button is not
rendered, so the remaining controls do not reserve an empty button-sized gap.
