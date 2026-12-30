declare module 'virtual:effectpress' {
  import type { PageManifest } from 'effectpress-core'
  import type { CompiledPage } from 'effectpress-mdx'

  export const manifest: PageManifest<CompiledPage>
  export const navigation: import('effectpress-core').NavigationNode[]
  export const navigations: Readonly<
    Record<string, import('effectpress-core').NavigationNode[]>
  >
  export const navigationMeta: import('effectpress-core').NavigationMetaMap
  export const navigationMetas: Readonly<
    Record<string, import('effectpress-core').NavigationMetaMap>
  >
  export const siteConfig: import('effectpress-core').SiteConfig
  export const i18n: import('effectpress-core').ResolvedI18nConfig
  export const seo: import('effectpress-core').ResolvedSeoConfig
  export const og: Pick<
    import('effectpress-core').ResolvedOgImageConfig,
    'enabled' | 'directory' | 'width' | 'height'
  >
  export const basePath: string
  export const layout: import('effectpress-core').ResolvedEffectpressConfig['layout']
  export const landing: import('effectpress-core').ResolvedLandingConfig
  export const banner: import('effectpress-core').BannerConfig | undefined
  export const feedback: import('effectpress-core').FeedbackConfig | undefined
  export const markdown: boolean
  export const ai: import('effectpress-core').ResolvedEffectpressConfig['ai']
  export const searchIndexUrls: Readonly<Record<string, string>>
  export const landingSocialImages: Readonly<Record<string, string>>
  export default manifest
}
