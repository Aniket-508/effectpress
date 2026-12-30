import { describe, expect, it } from 'vitest'

import { compile, documentToMarkdown } from '../src/index.js'

describe('documentToMarkdown', () => {
  it('serializes deterministic MDX into portable Markdown', async () => {
    const page = await compile(
      `# Effects

<Callout type="tip" title="Typed">
Use **scopes** and [the guide](/docs/guide).
</Callout>

| API | Purpose |
| :-- | --: |
| Scope | Cleanup |

\`\`\`ts
const program = Effect.succeed(1)
\`\`\`
`,
      { highlight: false },
    )

    expect(
      documentToMarkdown(page.document, { baseUrl: 'https://example.com' }),
    ).toBe(`# Effects

> [!TIP] Typed
> Use **scopes** and [the guide](https://example.com/docs/guide).

| API | Purpose |
| :--- | ---: |
| Scope | Cleanup |

\`\`\`ts
const program = Effect.succeed(1)
\`\`\`
`)
  })

  it('serializes the authored package-install block instead of generated variants', async () => {
    const page = await compile(
      '# Install\n\n```package-install\neffectpress foldkit effect\n```',
      { highlight: false },
    )

    expect(documentToMarkdown(page.document)).toBe(`# Install

\`\`\`package-install
effectpress foldkit effect
\`\`\`
`)
  })

  it('does not silently drop a self-closing island with no static content', async () => {
    const page = await compile(
      `# Title

<WithChildren>CHILD_TEXT_OF_ISLAND</WithChildren>

<SelfClosing />
`,
    )

    const markdown = documentToMarkdown(page.document)
    expect(markdown).toContain('CHILD_TEXT_OF_ISLAND')
    expect(markdown).toContain('SelfClosing')
  })

  it('falls back to label/value/caption attributes for a childless component', async () => {
    const page = await compile(
      `# Title

<Metric label="Uptime" value="99.9%" />
`,
    )

    expect(documentToMarkdown(page.document)).toContain('Uptime: 99.9%')
  })

  it('keeps Markdown after a childless inline component parseable', async () => {
    const page = await compile(
      `# Title

<Status /> See [the guide](/guide).
`,
    )

    expect(documentToMarkdown(page.document)).toContain(
      '`<Status />` See [the guide](/guide).',
    )
  })

  it('keeps folder nesting in exported file trees', async () => {
    const page = await compile(
      `# Title

<Files>
  <Folder name="content">
    <Folder name="docs">
      <File name="index.mdx" />
    </Folder>
  </Folder>
  <File name="effectpress.config.ts" />
</Files>
`,
    )

    expect(documentToMarkdown(page.document)).toContain(
      [
        '- `content/`',
        '  - `docs/`',
        '    - `index.mdx`',
        '- `effectpress.config.ts`',
      ].join('\n'),
    )
  })

  it('exports notes written inside a file entry', async () => {
    const page = await compile(
      `# Title

<Files>
  <File name="env.ts">

  Read [the guide](/guide).

  </File>
</Files>
`,
    )

    expect(documentToMarkdown(page.document)).toContain(
      '- `env.ts`\n\n  Read [the guide](/guide).',
    )
  })

  it('keeps paragraphs of one quote or callout together', async () => {
    const page = await compile(
      `# Title

> First.
>
> Second.

<Callout type="tip">

Third.

Fourth.

</Callout>
`,
    )

    const markdown = documentToMarkdown(page.document)
    expect(markdown).toContain('> First.\n>\n> Second.')
    expect(markdown).toContain('> [!TIP]\n> Third.\n>\n> Fourth.')
  })

  it('downlevels Blume components for agent-readable Markdown', async () => {
    const page = await compile(
      `---
title: Components
---

<Steps>
  <Step>Install dependencies.</Step>
  <Step>Build the site.</Step>
</Steps>

<Tabs>
  <Tab title="pnpm">pnpm build</Tab>
  <Tab title="npm">npm run build</Tab>
</Tabs>

<Accordion>
  <AccordionItem title="Details">More information.</AccordionItem>
</Accordion>

<YouTube id="abc123" caption="Watch the demo" />

<Visibility for="web">Browser-only chrome.</Visibility>
<Visibility for="agents">Agent context.</Visibility>
`,
      { highlight: false },
    )

    const markdown = documentToMarkdown(page.document)
    expect(markdown).toContain('1. Install dependencies.')
    expect(markdown).toContain('2. Build the site.')
    expect(markdown).toContain('**pnpm**\n\npnpm build')
    expect(markdown).toContain('**Details**\n\nMore information.')
    expect(markdown).toContain(
      '[Watch the demo](https://www.youtube.com/watch?v=abc123)',
    )
    expect(markdown).not.toContain('Browser-only chrome.')
    expect(markdown).toContain('Agent context.')
  })

  it('supports custom component serializers with frontmatter context', async () => {
    const page = await compile(
      `---
title: Status
status: beta
---

<Status kind="release">Fallback content.</Status>
`,
      { highlight: false },
    )

    expect(
      documentToMarkdown(page.document, {
        frontmatter: { status: 'beta' },
        components: {
          Status: ({ attributes, frontmatter }) =>
            `Status: ${String(frontmatter.status)} (${attributes.kind})`,
        },
      }),
    ).toContain('Status: beta (release)')
  })
})
