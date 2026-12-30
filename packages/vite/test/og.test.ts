import type { OgImageTemplateContext } from 'effectpress-core'
import { describe, expect, it } from 'vitest'

import { defaultOgImageTemplate, renderOgImage } from '../src/og.js'

const context = {
  kind: 'page',
  site: {
    title: 'Effectpress',
    logoText: 'Effectpress',
    baseUrl: 'https://effectpress.vercel.app',
  },
  title: 'Quick <Start>',
  description: 'Build documentation with Foldkit & Effect.',
  locale: 'en',
  slug: 'quick-start',
  width: 1200,
  height: 630,
} as const

describe('Open Graph image rendering', () => {
  it('builds the branded template from escaped route metadata', async () => {
    const markup = await defaultOgImageTemplate({
      ...context,
      logoSvg: '<svg viewBox="0 0 200 200"><path d="M0 0h1v1z"/></svg>',
    })

    expect(markup).toContain('Quick &lt;Start&gt;')
    expect(markup).toContain('Foldkit &amp; Effect.')
    expect(markup).toContain('Made by Tarkaworks')
    expect(markup).not.toContain('effectpress.vercel.app')
    expect(markup).not.toContain('transform:rotate')
    expect(markup).not.toContain('border:')
    expect(markup).toContain('right:-74px;bottom:-150px')
    expect(markup).not.toContain('top:15px')
    expect(markup).toContain('M0 0h1v1z')
  })

  it('renders deterministic PNG dimensions and supplies the default logo', async () => {
    let received: OgImageTemplateContext | undefined
    const image = await renderOgImage(
      { ...context, width: 600, height: 315 },
      templateContext => {
        received = templateContext
        return `<div style="width:100%;height:100%;display:flex;background:#1c1a20;color:white;font-family:Inter,sans-serif;align-items:center;justify-content:center;font-size:48px;">Effectpress</div>`
      },
    )
    const png = Buffer.from(image)

    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
    expect(png.readUInt32BE(16)).toBe(600)
    expect(png.readUInt32BE(20)).toBe(315)
    expect(received?.logoSvg).toContain('effectpress-icon-gradient')
    expect(received?.logoSvg).toContain('<circle cx="90" cy="90" r="89"')
  })

  it('keeps the Effectpress gradient in the built-in social image', async () => {
    const markup = await defaultOgImageTemplate({
      ...context,
      logoSvg:
        '<svg viewBox="0 0 180 180"><circle fill="url(#effectpress-icon-gradient)"/><linearGradient id="effectpress-icon-gradient"><stop stop-color="var(--fd-background, #f8f7fb)"/><stop stop-color="var(--fd-primary, #82b536)"/></linearGradient></svg>',
    })

    expect(markup).toContain('fill="url(#effectpress-icon-gradient)"')
    expect(markup).toContain('stop-color="#1c1a20"')
    expect(markup).toContain('stop-color="#9bd32e"')
  })
})
