import { Schema as S } from 'effect'

import type { ContentAdapter } from '@effectpress/content'

export const UiTranslations = S.Struct({
  home: S.optionalKey(S.String),
  selectLanguage: S.optionalKey(S.String),
  colorTheme: S.optionalKey(S.String),
  lightTheme: S.optionalKey(S.String),
  systemTheme: S.optionalKey(S.String),
  darkTheme: S.optionalKey(S.String),
  search: S.optionalKey(S.String),
  searchDocumentation: S.optionalKey(S.String),
  closeSearch: S.optionalKey(S.String),
  searchResults: S.optionalKey(S.String),
  searchPrompt: S.optionalKey(S.String),
  searching: S.optionalKey(S.String),
  searchUnavailable: S.optionalKey(S.String),
  noSearchResults: S.optionalKey(S.String),
  searchResultsAvailable: S.optionalKey(S.String),
  searchFilters: S.optionalKey(S.String),
  openNavigation: S.optionalKey(S.String),
  closeNavigation: S.optionalKey(S.String),
  documentationNavigation: S.optionalKey(S.String),
  documentation: S.optionalKey(S.String),
  selectDocumentation: S.optionalKey(S.String),
  skipToContent: S.optionalKey(S.String),
  onThisPage: S.optionalKey(S.String),
  tableOfContents: S.optionalKey(S.String),
  copyPageMarkdown: S.optionalKey(S.String),
  copyPage: S.optionalKey(S.String),
  loading: S.optionalKey(S.String),
  copiedMarkdown: S.optionalKey(S.String),
  tryCopyAgain: S.optionalKey(S.String),
  copyMarkdown: S.optionalKey(S.String),
  openPage: S.optionalKey(S.String),
  openPageMenu: S.optionalKey(S.String),
  openInGitHub: S.optionalKey(S.String),
  viewAsMarkdown: S.optionalKey(S.String),
  openInSciraAi: S.optionalKey(S.String),
  openInChatGPT: S.optionalKey(S.String),
  openInClaude: S.optionalKey(S.String),
  openInCursor: S.optionalKey(S.String),
  openInGrok: S.optionalKey(S.String),
  openInV0: S.optionalKey(S.String),
  openInPerplexity: S.optionalKey(S.String),
  openInGemini: S.optionalKey(S.String),
  editOnGitHub: S.optionalKey(S.String),
  openInChat: S.optionalKey(S.String),
  connectToMcp: S.optionalKey(S.String),
  copyMcpServerUrl: S.optionalKey(S.String),
  copyClaudeCodeCommand: S.optionalKey(S.String),
  copyCodexCommand: S.optionalKey(S.String),
  addToCursor: S.optionalKey(S.String),
  addToVsCode: S.optionalKey(S.String),
  exportPage: S.optionalKey(S.String),
  exportToPdf: S.optionalKey(S.String),
  exportToEpub: S.optionalKey(S.String),
  askAiAboutPage: S.optionalKey(S.String),
  askAi: S.optionalKey(S.String),
  closeAi: S.optionalKey(S.String),
  aiTitle: S.optionalKey(S.String),
  aiDescription: S.optionalKey(S.String),
  aiPlaceholder: S.optionalKey(S.String),
  aiSend: S.optionalKey(S.String),
  aiThinking: S.optionalKey(S.String),
  aiUnavailable: S.optionalKey(S.String),
  aiSources: S.optionalKey(S.String),
  pagination: S.optionalKey(S.String),
  previousPage: S.optionalKey(S.String),
  nextPage: S.optionalKey(S.String),
  lastUpdated: S.optionalKey(S.String),
  dismissBanner: S.optionalKey(S.String),
  imagePreview: S.optionalKey(S.String),
  closeImagePreview: S.optionalKey(S.String),
  wasThisHelpful: S.optionalKey(S.String),
  helpful: S.optionalKey(S.String),
  notHelpful: S.optionalKey(S.String),
  feedbackThanks: S.optionalKey(S.String),
  feedbackFailed: S.optionalKey(S.String),
  feedbackPlaceholder: S.optionalKey(S.String),
  feedbackSubmit: S.optionalKey(S.String),
  feedbackSubmitAgain: S.optionalKey(S.String),
  feedbackViewOnGitHub: S.optionalKey(S.String),
  builtWith: S.optionalKey(S.String),
  documentNotFound: S.optionalKey(S.String),
  loadingDocumentation: S.optionalKey(S.String),
  goToDocumentationHome: S.optionalKey(S.String),
  copyCode: S.optionalKey(S.String),
  codeCopied: S.optionalKey(S.String),
  copy: S.optionalKey(S.String),
  copied: S.optionalKey(S.String),
  mainNavigation: S.optionalKey(S.String),
  diveIn: S.optionalKey(S.String),
  readTheDocs: S.optionalKey(S.String),
  viewOnGitHub: S.optionalKey(S.String),
  copyCreateCommand: S.optionalKey(S.String),
  exploreDocumentation: S.optionalKey(S.String),
})
export type UiTranslations = typeof UiTranslations.Type

export interface ResolvedUiTranslations {
  readonly home: string
  readonly selectLanguage: string
  readonly colorTheme: string
  readonly lightTheme: string
  readonly systemTheme: string
  readonly darkTheme: string
  readonly search: string
  readonly searchDocumentation: string
  readonly closeSearch: string
  readonly searchResults: string
  readonly searchPrompt: string
  readonly searching: string
  readonly searchUnavailable: string
  readonly noSearchResults: string
  readonly searchResultsAvailable: string
  readonly searchFilters: string
  readonly openNavigation: string
  readonly closeNavigation: string
  readonly documentationNavigation: string
  readonly documentation: string
  readonly selectDocumentation: string
  readonly skipToContent: string
  readonly onThisPage: string
  readonly tableOfContents: string
  readonly copyPageMarkdown: string
  readonly copyPage: string
  readonly loading: string
  readonly copiedMarkdown: string
  readonly tryCopyAgain: string
  readonly copyMarkdown: string
  readonly openPage: string
  readonly openPageMenu: string
  readonly openInGitHub: string
  readonly viewAsMarkdown: string
  readonly openInSciraAi: string
  readonly openInChatGPT: string
  readonly openInClaude: string
  readonly openInCursor: string
  readonly openInGrok: string
  readonly openInV0: string
  readonly openInPerplexity: string
  readonly openInGemini: string
  readonly editOnGitHub: string
  readonly openInChat: string
  readonly connectToMcp: string
  readonly copyMcpServerUrl: string
  readonly copyClaudeCodeCommand: string
  readonly copyCodexCommand: string
  readonly addToCursor: string
  readonly addToVsCode: string
  readonly exportPage: string
  readonly exportToPdf: string
  readonly exportToEpub: string
  readonly askAiAboutPage: string
  readonly askAi: string
  readonly closeAi: string
  readonly aiTitle: string
  readonly aiDescription: string
  readonly aiPlaceholder: string
  readonly aiSend: string
  readonly aiThinking: string
  readonly aiUnavailable: string
  readonly aiSources: string
  readonly pagination: string
  readonly previousPage: string
  readonly nextPage: string
  readonly lastUpdated: string
  readonly dismissBanner: string
  readonly imagePreview: string
  readonly closeImagePreview: string
  readonly wasThisHelpful: string
  readonly helpful: string
  readonly notHelpful: string
  readonly feedbackThanks: string
  readonly feedbackFailed: string
  readonly feedbackPlaceholder: string
  readonly feedbackSubmit: string
  readonly feedbackSubmitAgain: string
  readonly feedbackViewOnGitHub: string
  readonly builtWith: string
  readonly documentNotFound: string
  readonly loadingDocumentation: string
  readonly goToDocumentationHome: string
  readonly copyCode: string
  readonly codeCopied: string
  readonly copy: string
  readonly copied: string
  readonly mainNavigation: string
  readonly diveIn: string
  readonly readTheDocs: string
  readonly viewOnGitHub: string
  readonly copyCreateCommand: string
  readonly exploreDocumentation: string
}

export const defaultUiTranslations: ResolvedUiTranslations = {
  home: 'home',
  selectLanguage: 'Select language',
  colorTheme: 'Color theme',
  lightTheme: 'Light',
  systemTheme: 'System',
  darkTheme: 'Dark',
  search: 'Search',
  searchDocumentation: 'Search documentation',
  closeSearch: 'Close search',
  searchResults: 'Search results',
  searchPrompt: 'Start typing to search every document.',
  searching: 'Searching…',
  searchUnavailable: 'Search is temporarily unavailable.',
  noSearchResults: 'No results for “{query}”.',
  searchResultsAvailable: '{count} results available.',
  searchFilters: 'Filter by topic',
  openNavigation: 'Open navigation',
  closeNavigation: 'Close navigation',
  documentationNavigation: 'Documentation navigation',
  documentation: 'Documentation',
  selectDocumentation: 'Select documentation',
  skipToContent: 'Skip to content',
  onThisPage: 'On this page',
  tableOfContents: 'Table of contents',
  copyPageMarkdown: 'Copy page',
  copyPage: 'Copy page',
  loading: 'Loading…',
  copiedMarkdown: 'Copied Markdown',
  tryCopyAgain: 'Try Copy Again',
  copyMarkdown: 'Copy page',
  openPage: 'Open',
  openPageMenu: 'Open page options',
  openInGitHub: 'Edit on GitHub',
  viewAsMarkdown: 'View as Markdown',
  openInSciraAi: 'Open in Scira AI',
  openInChatGPT: 'Open in ChatGPT',
  openInClaude: 'Open in Claude',
  openInCursor: 'Open in Cursor',
  openInGrok: 'Open in Grok',
  openInV0: 'Open in v0',
  openInPerplexity: 'Open in Perplexity',
  openInGemini: 'Open in Gemini',
  editOnGitHub: 'Edit on GitHub',
  openInChat: 'Open in Chat',
  connectToMcp: 'Connect to MCP',
  copyMcpServerUrl: 'Copy server URL',
  copyClaudeCodeCommand: 'Copy Claude Code command',
  copyCodexCommand: 'Copy Codex command',
  addToCursor: 'Add to Cursor',
  addToVsCode: 'Add to VS Code',
  exportPage: 'Export',
  exportToPdf: 'Export to PDF',
  exportToEpub: 'Export to EPUB',
  askAiAboutPage: 'Read {url} so I can ask questions about it.',
  askAi: 'Ask AI',
  closeAi: 'Close AI assistant',
  aiTitle: 'Ask the documentation',
  aiDescription: 'Answers use this documentation as context.',
  aiPlaceholder: 'Ask a question…',
  aiSend: 'Send',
  aiThinking: 'Thinking…',
  aiUnavailable: 'The AI assistant is temporarily unavailable.',
  aiSources: 'Sources',
  pagination: 'Pagination',
  previousPage: 'Previous',
  nextPage: 'Next',
  lastUpdated: 'Last updated {date}',
  dismissBanner: 'Dismiss announcement',
  imagePreview: 'Image preview',
  closeImagePreview: 'Close image preview',
  wasThisHelpful: 'How is this guide?',
  helpful: 'Good',
  notHelpful: 'Bad',
  feedbackThanks: 'Thank you for your feedback!',
  feedbackFailed: 'Feedback could not be sent. Please try again.',
  feedbackPlaceholder: 'Leave your feedback…',
  feedbackSubmit: 'Submit',
  feedbackSubmitAgain: 'Submit again',
  feedbackViewOnGitHub: 'View on GitHub',
  builtWith: 'Built with Effectpress and Foldkit.',
  documentNotFound: 'Document not found',
  loadingDocumentation: 'Loading documentation…',
  goToDocumentationHome: 'Go to documentation home',
  copyCode: 'Copy code',
  codeCopied: 'Code copied',
  copy: 'Copy',
  copied: 'Copied',
  mainNavigation: 'Main',
  diveIn: 'Dive In',
  readTheDocs: 'Read the docs',
  viewOnGitHub: 'View on GitHub',
  copyCreateCommand: 'Copy create command',
  exploreDocumentation: 'Explore the documentation',
}

export const LocaleConfig = S.Struct({
  locale: S.String,
  name: S.String,
  dir: S.optionalKey(S.Literals(['ltr', 'rtl'])),
  ui: S.optionalKey(UiTranslations),
})
export type LocaleConfig = typeof LocaleConfig.Type

export const I18nConfig = S.Struct({
  defaultLocale: S.String,
  fallbackLocale: S.optionalKey(S.String),
  parser: S.optionalKey(S.Literals(['dir', 'dot'])),
  hideLocale: S.optionalKey(S.Literals(['never', 'default-locale', 'always'])),
  locales: S.Array(LocaleConfig),
})
export type I18nConfig = typeof I18nConfig.Type

export interface ResolvedLocaleConfig {
  readonly locale: string
  readonly name: string
  readonly dir: 'ltr' | 'rtl'
  readonly ui: ResolvedUiTranslations
}

export interface ResolvedI18nConfig {
  readonly enabled: boolean
  readonly defaultLocale: string
  readonly fallbackLocale: string
  readonly parser: 'dir' | 'dot'
  readonly hideLocale: 'never' | 'default-locale' | 'always'
  readonly locales: ReadonlyArray<ResolvedLocaleConfig>
}

export const SiteConfig = S.Struct({
  title: S.String,
  description: S.optionalKey(S.String),
  baseUrl: S.optionalKey(S.String),
  logoText: S.optionalKey(S.String),
  badge: S.optionalKey(S.String),
  tagline: S.optionalKey(S.String),
  githubUrl: S.optionalKey(S.String),
  /** Repository-relative directory that contains documentation source files. */
  githubContentPath: S.optionalKey(S.String),
  discordUrl: S.optionalKey(S.String),
  xUrl: S.optionalKey(S.String),
  npmUrl: S.optionalKey(S.String),
  keywords: S.optionalKey(S.Array(S.String)),
  socialImage: S.optionalKey(S.String),
  favicon: S.optionalKey(S.String),
  locale: S.optionalKey(S.String),
  /** Custom SVG markup keyed by the icon names used in page frontmatter/meta.json. */
  icons: S.optionalKey(S.Record(S.String, S.String)),
})
export type SiteConfig = typeof SiteConfig.Type

export const SeoEntityConfig = S.Struct({
  type: S.optionalKey(S.Literals(['Organization', 'Person'])),
  name: S.String,
  url: S.optionalKey(S.String),
  logo: S.optionalKey(S.String),
})
export type SeoEntityConfig = typeof SeoEntityConfig.Type

export const SeoConfig = S.Struct({
  /** Page title format. `%s` is replaced with the page title. */
  titleTemplate: S.optionalKey(S.String),
  author: S.optionalKey(SeoEntityConfig),
  publisher: S.optionalKey(SeoEntityConfig),
  twitterSite: S.optionalKey(S.String),
  twitterCreator: S.optionalKey(S.String),
  robots: S.optionalKey(
    S.Struct({
      enabled: S.optionalKey(S.Boolean),
      index: S.optionalKey(S.Boolean),
      follow: S.optionalKey(S.Boolean),
    }),
  ),
  /** robots.txt Content-Signal declarations for search, inference, and training. */
  contentSignals: S.optionalKey(
    S.Union([
      S.Boolean,
      S.Struct({
        search: S.optionalKey(S.Boolean),
        aiInput: S.optionalKey(S.Boolean),
        aiTrain: S.optionalKey(S.Boolean),
      }),
    ]),
  ),
  /** Emit agent-readability.json. Enabled by default. */
  agentReadability: S.optionalKey(S.Boolean),
  jsonLd: S.optionalKey(S.Boolean),
})
export type SeoConfig = typeof SeoConfig.Type

export interface ResolvedSeoConfig {
  readonly titleTemplate: string
  readonly author: SeoEntityConfig
  readonly publisher: SeoEntityConfig
  readonly twitterSite?: string
  readonly twitterCreator?: string
  readonly robots: {
    readonly enabled: boolean
    readonly index: boolean
    readonly follow: boolean
  }
  readonly contentSignals:
    | false
    | {
        readonly search: boolean
        readonly aiInput: boolean
        readonly aiTrain: boolean
      }
  readonly agentReadability: boolean
  readonly jsonLd: boolean
}

export interface RedirectConfig {
  readonly from: string
  readonly to: string
  readonly status?: 301 | 302 | 307 | 308
}

export interface WebBotAuthConfig {
  readonly keys: ReadonlyArray<Readonly<Record<string, unknown>>>
}

export interface McpConfig {
  readonly enabled?: boolean
  readonly name?: string
  readonly instructions?: string
  readonly route?: string
}

export interface AiConfig {
  readonly endpoint?: string
  /** Plain-Markdown serializers for custom MDX components. */
  readonly markdownComponents?: Readonly<
    Record<
      string,
      (input: {
        readonly attributes: Readonly<Record<string, string>>
        readonly children: string
        readonly frontmatter: Readonly<Record<string, unknown>>
      }) => string | null
    >
  >
  /** Register search_docs, get_page, and list_pages with browser model contexts. */
  readonly webmcp?: boolean
  /** Directory containing Agent Skills, relative to the project root. */
  readonly skills?: string
  /** Public JWKs published through the Web Bot Auth discovery endpoint. */
  readonly webBotAuth?: WebBotAuthConfig
  readonly mcp?: McpConfig
}

export const LayoutPreset = S.Literals(['docs', 'notebook', 'flux', 'glass'])
export type LayoutPreset = typeof LayoutPreset.Type

export const LandingSection = S.Literals([
  'hero',
  'overview',
  'stack',
  'features',
  'ai',
  'proof',
  'cta',
])
export type LandingSection = typeof LandingSection.Type

export const LandingFooterConfig = S.Struct({
  author: S.optionalKey(S.String),
  authorUrl: S.optionalKey(S.String),
  copyright: S.optionalKey(S.String),
  twitterUrl: S.optionalKey(S.String),
})
export type LandingFooterConfig = typeof LandingFooterConfig.Type

export const BannerConfig = S.Struct({
  content: S.String,
  id: S.optionalKey(S.String),
  href: S.optionalKey(S.String),
  variant: S.optionalKey(S.Literals(['default', 'rainbow'])),
  dismissible: S.optionalKey(S.Boolean),
})
export type BannerConfig = typeof BannerConfig.Type

export const FeedbackConfig = S.Struct({
  endpoint: S.optionalKey(S.String),
  prompt: S.optionalKey(S.String),
})
export type FeedbackConfig = typeof FeedbackConfig.Type

export const LandingConfig = S.Struct({
  sections: S.optionalKey(S.Array(LandingSection)),
  headline: S.optionalKey(S.String),
  description: S.optionalKey(S.String),
  command: S.optionalKey(S.String),
  footer: S.optionalKey(LandingFooterConfig),
})
export type LandingConfig = typeof LandingConfig.Type

export const defaultLandingSections: ReadonlyArray<LandingSection> = [
  'hero',
  'overview',
  'features',
  'cta',
]

export interface ResolvedLandingConfig {
  readonly sections: ReadonlyArray<LandingSection>
  readonly headline?: string
  readonly description?: string
  readonly command: string
  readonly footer?: LandingFooterConfig
}

export type OgImageKind = 'landing' | 'page'

export interface OgImageTemplateContext {
  readonly kind: OgImageKind
  readonly site: SiteConfig
  readonly title: string
  readonly description?: string
  readonly locale: string
  readonly slug: string
  readonly width: number
  readonly height: number
  /** SVG markup used by the default template and available to custom templates. */
  readonly logoSvg: string
}

/** HTML rendered to a PNG by Takumi during the production build. */
export type OgImageTemplate = (
  context: OgImageTemplateContext,
) => string | Promise<string>

export interface OgImageConfig {
  readonly directory?: string
  readonly width?: number
  readonly height?: number
  readonly logoSvg?: string
  readonly template?: OgImageTemplate
}

export interface ResolvedOgImageConfig {
  readonly enabled: boolean
  readonly directory: string
  readonly width: number
  readonly height: number
  readonly logoSvg?: string
  readonly template?: OgImageTemplate
}

export const defineOgTemplate = <Template extends OgImageTemplate>(
  template: Template,
): Template => template

/** The author-facing site configuration accepted by `defineConfig`. */
export interface EffectpressConfig {
  readonly site: SiteConfig
  readonly seo?: SeoConfig
  readonly i18n?: I18nConfig
  readonly content?: {
    readonly dir?: string
    readonly sources?: ReadonlyArray<ContentAdapter>
    readonly lastModified?: 'git' | 'filesystem' | false
  }
  readonly basePath?: string
  readonly layout?: {
    readonly preset?: LayoutPreset
  }
  readonly landing?: LandingConfig
  readonly banner?: BannerConfig
  readonly feedback?: false | FeedbackConfig
  readonly llms?:
    | boolean
    | {
        readonly enabled?: boolean
        /** Emit provenance frontmatter in `.md` output and version/date corpus headers. Default: `true`. */
        readonly frontmatter?: boolean
        /** Version stamped into `.md` frontmatter and `llms.txt`/`llms-full.txt` headers. Default: the site's `package.json` version. */
        readonly version?: string
      }
  readonly markdown?: boolean
  readonly sitemap?: boolean
  readonly rss?:
    | boolean
    | {
        readonly path?: string
        readonly title?: string
        readonly description?: string
      }
  readonly og?: boolean | OgImageConfig
  readonly prerender?: boolean
  readonly search?: {
    readonly staticIndex?: boolean
  }
  /** Optional embedded assistant backed by a server-side endpoint. */
  readonly ai?: false | AiConfig
  readonly headers?: boolean
  readonly redirects?: boolean | ReadonlyArray<RedirectConfig>
  readonly agentManifest?: boolean
  readonly fonts?: {
    readonly sans?: string | string[]
    readonly mono?: string | string[]
  }
  readonly frontmatter?: {
    readonly extend?: (
      base: Readonly<Record<string, unknown>>,
    ) => Readonly<Record<string, unknown>>
  }
  readonly images?: {
    readonly optimize?: boolean
    readonly formats?: ReadonlyArray<'webp' | 'avif' | 'png' | 'jpeg'>
    readonly sizes?: ReadonlyArray<number>
  }
  readonly comments?:
    | {
        readonly provider: 'giscus' | 'utterances'
        readonly repo: string
        readonly repoId: string
        readonly category?: string
        readonly categoryId?: string
        readonly mapping?: 'url' | 'title' | 'og:title' | 'specific' | 'number'
        readonly reactions?: boolean
        readonly inputPosition?: 'top' | 'bottom'
        readonly theme?:
          'light' | 'dark' | 'preferred_color_scheme' | 'transparent'
        readonly lang?: string
      }
    | false
  readonly analytics?:
    | {
        readonly provider: 'vercel' | 'plausible' | 'umami' | 'posthog' | 'ga4'
        readonly domain?: string
        readonly apiHost?: string
        readonly measurementId?: string
      }
    | false
}

/** `EffectpressConfig` after defaults are applied; consumed by `@effectpress/vite` and `effectpress`. */
export interface ResolvedEffectpressConfig {
  readonly site: SiteConfig
  readonly seo: ResolvedSeoConfig
  readonly i18n: ResolvedI18nConfig
  readonly content: {
    readonly dir: string
    readonly sources: ReadonlyArray<ContentAdapter>
    readonly lastModified: 'git' | 'filesystem' | false
  }
  readonly basePath: string
  readonly layout: {
    readonly preset: LayoutPreset
  }
  readonly landing: ResolvedLandingConfig
  readonly banner?: BannerConfig
  readonly feedback: false | FeedbackConfig
  readonly llms: boolean
  readonly llmsFrontmatter: boolean
  readonly llmsVersion?: string
  readonly markdown: boolean
  readonly sitemap: boolean
  readonly rss: {
    readonly enabled: boolean
    readonly path: string
    readonly title: string
    readonly description?: string
  }
  readonly og: ResolvedOgImageConfig
  readonly prerender: boolean
  readonly search: {
    readonly staticIndex: boolean
  }
  readonly ai: {
    readonly enabled: boolean
    readonly endpoint: string
    readonly markdownComponents: NonNullable<AiConfig['markdownComponents']>
    readonly webmcp: boolean
    readonly skills?: string
    readonly webBotAuth: WebBotAuthConfig
    readonly mcp: {
      readonly enabled: boolean
      readonly name: string
      readonly instructions?: string
      readonly route: string
    }
  }
  readonly headers: boolean
  readonly redirects: {
    readonly enabled: boolean
    readonly rules: ReadonlyArray<Required<RedirectConfig>>
  }
  readonly agentManifest: boolean
  readonly fonts: {
    readonly sans: string[]
    readonly mono: string[]
  }
  readonly frontmatter: {
    readonly extend?: (
      base: Readonly<Record<string, unknown>>,
    ) => Readonly<Record<string, unknown>>
  }
  readonly images: {
    readonly optimize: boolean
    readonly formats: ReadonlyArray<'webp' | 'avif' | 'png' | 'jpeg'>
    readonly sizes: ReadonlyArray<number>
  }
  readonly comments: {
    readonly enabled: boolean
    readonly provider?: 'giscus' | 'utterances'
    readonly repo?: string
    readonly repoId?: string
    readonly category?: string
    readonly categoryId?: string
    readonly mapping?: 'url' | 'title' | 'og:title' | 'specific' | 'number'
    readonly reactions?: boolean
    readonly inputPosition?: 'top' | 'bottom'
    readonly theme?: 'light' | 'dark' | 'preferred_color_scheme' | 'transparent'
    readonly lang?: string
  }
  readonly analytics: {
    readonly enabled: boolean
    readonly provider?: 'vercel' | 'plausible' | 'umami' | 'posthog' | 'ga4'
    readonly domain?: string
    readonly apiHost?: string
    readonly measurementId?: string
  }
}

const normalizeBasePath = (value: string): string => {
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`
  if (withLeadingSlash === '/') return ''
  return withLeadingSlash.replace(/\/+$/, '')
}

const resolveI18n = (
  value: I18nConfig | undefined,
  legacyLocale: string | undefined,
): ResolvedI18nConfig => {
  if (value === undefined) {
    const locale = legacyLocale ?? 'en'
    return {
      enabled: false,
      defaultLocale: locale,
      fallbackLocale: locale,
      parser: 'dir',
      hideLocale: 'never',
      locales: [
        {
          locale,
          name: locale,
          dir: 'ltr',
          ui: defaultUiTranslations,
        },
      ],
    }
  }
  const decoded = S.decodeUnknownSync(I18nConfig)(value)
  if (decoded.locales.length === 0)
    throw new TypeError('Effectpress i18n.locales must not be empty.')
  const localePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/iu
  const localeNames = new Set<string>()
  for (const locale of decoded.locales) {
    if (!localePattern.test(locale.locale))
      throw new TypeError(
        `Effectpress locale ${JSON.stringify(locale.locale)} is not a valid URL-safe locale.`,
      )
    if (localeNames.has(locale.locale))
      throw new TypeError(`Effectpress locale ${locale.locale} is duplicated.`)
    localeNames.add(locale.locale)
  }
  if (!localeNames.has(decoded.defaultLocale))
    throw new TypeError(
      `Effectpress default locale ${decoded.defaultLocale} is not listed in i18n.locales.`,
    )
  const fallbackLocale = decoded.fallbackLocale ?? decoded.defaultLocale
  if (!localeNames.has(fallbackLocale))
    throw new TypeError(
      `Effectpress fallback locale ${fallbackLocale} is not listed in i18n.locales.`,
    )
  return {
    enabled: true,
    defaultLocale: decoded.defaultLocale,
    fallbackLocale,
    parser: decoded.parser ?? 'dir',
    hideLocale: decoded.hideLocale ?? 'never',
    locales: decoded.locales.map(locale => ({
      locale: locale.locale,
      name: locale.name,
      dir: locale.dir ?? 'ltr',
      ui: { ...defaultUiTranslations, ...locale.ui },
    })),
  }
}

export const localeDefinition = (
  i18n: ResolvedI18nConfig,
  locale: string,
): ResolvedLocaleConfig =>
  i18n.locales.find(entry => entry.locale === locale) ??
  i18n.locales.find(entry => entry.locale === i18n.fallbackLocale) ??
  i18n.locales[0]!

export const interpolateTranslation = (
  value: string,
  variables: Readonly<Record<string, string | number>>,
): string =>
  Object.entries(variables).reduce(
    (result, [key, replacement]) =>
      result.replaceAll(`{${key}}`, String(replacement)),
    value,
  )

export const localeFromPathname = (
  i18n: ResolvedI18nConfig,
  pathname: string,
): string => {
  if (!i18n.enabled) return i18n.defaultLocale
  const segment = pathname.split('/').filter(Boolean)[0]
  return i18n.locales.some(entry => entry.locale === segment)
    ? segment!
    : i18n.defaultLocale
}

export const stripLocalePrefix = (
  i18n: ResolvedI18nConfig,
  pathname: string,
): string => {
  if (!i18n.enabled) return pathname
  const locale = pathname.split('/').filter(Boolean)[0]
  if (!i18n.locales.some(entry => entry.locale === locale)) return pathname
  const stripped = pathname.slice(locale!.length + 1)
  return stripped.length === 0
    ? '/'
    : stripped.startsWith('/')
      ? stripped
      : `/${stripped}`
}

export const localizedPathname = (
  i18n: ResolvedI18nConfig,
  locale: string,
  pathname: string,
): string => {
  const base = stripLocalePrefix(i18n, pathname)
  if (!i18n.enabled) return base
  if (
    i18n.hideLocale === 'always' ||
    (i18n.hideLocale === 'default-locale' && locale === i18n.defaultLocale)
  )
    return base
  return base === '/' ? `/${locale}` : `/${locale}${base}`
}

export const localeHomePath = (
  i18n: ResolvedI18nConfig,
  locale: string,
): string => localizedPathname(i18n, locale, '/')

/** Identity helper that gives `effectpress.config.ts` authors type-checking and autocomplete. */
export const defineConfig = <const Config extends EffectpressConfig>(
  config: Config,
): Config => config

const twitterHandle = (value: string | undefined): string | undefined => {
  if (value === undefined) return undefined
  const trimmed = value.trim()
  if (trimmed.length === 0) return undefined
  if (trimmed.startsWith('@')) return trimmed
  try {
    const handle = new URL(trimmed).pathname.split('/').filter(Boolean).at(0)
    return handle === undefined ? undefined : `@${handle}`
  } catch {
    return `@${trimmed}`
  }
}

export const resolveSeoConfig = (
  value: SeoConfig | undefined,
  site: SiteConfig,
): ResolvedSeoConfig => {
  const seo = S.decodeUnknownSync(SeoConfig)(value ?? {})
  const titleTemplate = seo.titleTemplate ?? `%s | ${site.title}`
  if (!titleTemplate.includes('%s'))
    throw new TypeError('Effectpress seo.titleTemplate must include `%s`.')
  const publisher = seo.publisher ?? {
    name: site.title,
    ...(site.baseUrl === undefined ? {} : { url: site.baseUrl }),
    ...(site.favicon === undefined ? {} : { logo: site.favicon }),
  }
  const twitterSite = twitterHandle(seo.twitterSite)
  const twitterCreator = twitterHandle(seo.twitterCreator)
  const signals =
    typeof seo.contentSignals === 'object' ? seo.contentSignals : undefined
  return {
    titleTemplate,
    author: seo.author ?? publisher,
    publisher,
    ...(twitterSite === undefined ? {} : { twitterSite }),
    ...(twitterCreator === undefined ? {} : { twitterCreator }),
    robots: {
      enabled: seo.robots?.enabled ?? true,
      index: seo.robots?.index ?? true,
      follow: seo.robots?.follow ?? true,
    },
    contentSignals:
      seo.contentSignals === false
        ? false
        : {
            search: signals?.search ?? true,
            aiInput: signals?.aiInput ?? true,
            aiTrain: signals?.aiTrain ?? true,
          },
    agentReadability: seo.agentReadability ?? true,
    jsonLd: seo.jsonLd ?? true,
  }
}

const normalizeRedirectPath = (value: string, field: 'from' | 'to'): string => {
  const trimmed = value.trim()
  if (trimmed.length === 0)
    throw new TypeError(`Effectpress redirect ${field} must not be empty.`)
  if (field === 'to' && /^[a-z][a-z0-9+.-]*:\/\//iu.test(trimmed))
    return trimmed
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

const resolveRedirects = (
  value: EffectpressConfig['redirects'],
): ResolvedEffectpressConfig['redirects'] => {
  if (!Array.isArray(value)) return { enabled: value === true, rules: [] }
  const from = new Set<string>()
  const rules = value.map(rule => {
    const source = normalizeRedirectPath(rule.from, 'from')
    if (from.has(source))
      throw new TypeError(
        `Effectpress redirect source ${source} is duplicated.`,
      )
    from.add(source)
    if (
      rule.status !== undefined &&
      !([301, 302, 307, 308] as const).includes(rule.status)
    )
      throw new TypeError(
        `Effectpress redirect ${source} has unsupported status ${String(rule.status)}.`,
      )
    return {
      from: source,
      to: normalizeRedirectPath(rule.to, 'to'),
      status: rule.status ?? 301,
    }
  })
  return { enabled: rules.length > 0, rules }
}

const resolveWebBotAuth = (
  value: WebBotAuthConfig | undefined,
): WebBotAuthConfig => {
  const keys = value?.keys ?? []
  if (!Array.isArray(keys))
    throw new TypeError('Effectpress ai.webBotAuth.keys must be an array.')
  const privateFields = new Set(['d', 'p', 'q', 'dp', 'dq', 'qi', 'oth', 'k'])
  for (const [index, key] of keys.entries()) {
    if (typeof key.kty !== 'string' || key.kty.length === 0)
      throw new TypeError(
        `Effectpress ai.webBotAuth.keys[${String(index)}] must include a JWK kty.`,
      )
    const privateField = Object.keys(key).find(field =>
      privateFields.has(field),
    )
    if (privateField !== undefined)
      throw new TypeError(
        `Effectpress ai.webBotAuth.keys[${String(index)}] contains private JWK material (${privateField}).`,
      )
  }
  return { keys }
}

const resolveSkills = (value: string | undefined): string | undefined => {
  if (value === undefined) return undefined
  const directory = value.trim()
  if (directory.length === 0)
    throw new TypeError('Effectpress ai.skills must not be empty.')
  return directory
}

const resolveMcp = (
  value: McpConfig | undefined,
  site: SiteConfig,
): ResolvedEffectpressConfig['ai']['mcp'] => {
  const name = (value?.name ?? site.title).trim()
  if (name.length === 0)
    throw new TypeError('Effectpress ai.mcp.name must not be empty.')
  const route = (value?.route ?? '/mcp').trim()
  if (!route.startsWith('/'))
    throw new TypeError(
      'Effectpress ai.mcp.route must be a root-relative path.',
    )
  return {
    enabled: value?.enabled ?? false,
    name,
    ...(value?.instructions === undefined
      ? {}
      : { instructions: value.instructions }),
    route,
  }
}

const ogDimension = (
  value: number | undefined,
  fallback: number,
  name: 'width' | 'height',
): number => {
  const resolved = value ?? fallback
  if (!Number.isInteger(resolved) || resolved <= 0)
    throw new TypeError(`Effectpress og.${name} must be a positive integer.`)
  return resolved
}

/** Validates a `EffectpressConfig` and fills in every default, producing the config the build consumes. */
export const resolveConfig = (
  config: EffectpressConfig,
): ResolvedEffectpressConfig => {
  const site = S.decodeUnknownSync(SiteConfig)(config.site)
  const seo = resolveSeoConfig(config.seo, site)
  const i18n = resolveI18n(config.i18n, site.locale)
  if (i18n.hideLocale === 'always' && i18n.locales.length > 1)
    throw new TypeError(
      'Effectpress i18n.hideLocale "always" requires a single locale in a static application; use "default-locale" for multilingual static output.',
    )
  const landing = S.decodeUnknownSync(LandingConfig)(config.landing ?? {})
  const banner =
    config.banner === undefined
      ? undefined
      : S.decodeUnknownSync(BannerConfig)(config.banner)
  const feedback =
    config.feedback === false
      ? false
      : config.feedback === undefined
        ? {}
        : S.decodeUnknownSync(FeedbackConfig)(config.feedback)
  const skills =
    typeof config.ai === 'object' ? resolveSkills(config.ai.skills) : undefined
  const landingSections = landing.sections ?? defaultLandingSections
  if (landingSections.length === 0 || !landingSections.includes('hero'))
    throw new TypeError(
      'Effectpress landing.sections must include hero so the page has a primary heading.',
    )
  if (new Set(landingSections).size !== landingSections.length)
    throw new TypeError(
      'Effectpress landing.sections must not contain duplicates.',
    )
  return {
    site: { ...site, locale: i18n.defaultLocale },
    seo,
    i18n,
    content: {
      dir: config.content?.dir ?? 'content/docs',
      sources: config.content?.sources ?? [],
      lastModified: config.content?.lastModified ?? 'git',
    },
    basePath: normalizeBasePath(config.basePath ?? '/docs'),
    layout: {
      preset: S.decodeUnknownSync(LayoutPreset)(
        config.layout?.preset ?? 'docs',
      ),
    },
    landing: {
      sections: landingSections,
      ...(landing.headline === undefined ? {} : { headline: landing.headline }),
      ...(landing.description === undefined
        ? {}
        : { description: landing.description }),
      command: landing.command ?? 'pnpm create effectpress@latest',
      ...(landing.footer === undefined ? {} : { footer: landing.footer }),
    },
    ...(banner === undefined ? {} : { banner }),
    feedback,
    llms:
      typeof config.llms === 'object'
        ? (config.llms.enabled ?? true)
        : (config.llms ?? true),
    llmsFrontmatter:
      typeof config.llms === 'object'
        ? (config.llms.frontmatter ?? true)
        : true,
    ...(typeof config.llms === 'object' && config.llms.version !== undefined
      ? { llmsVersion: config.llms.version }
      : {}),
    markdown: config.markdown ?? true,
    sitemap: config.sitemap ?? true,
    rss: {
      enabled: config.rss === true || typeof config.rss === 'object',
      path:
        typeof config.rss === 'object'
          ? (config.rss.path ?? 'rss.xml').replace(/^\/+|\/+$/gu, '')
          : 'rss.xml',
      title:
        typeof config.rss === 'object'
          ? (config.rss.title ?? site.title)
          : site.title,
      ...(typeof config.rss === 'object' && config.rss.description !== undefined
        ? { description: config.rss.description }
        : site.description === undefined
          ? {}
          : { description: site.description }),
    },
    og: {
      enabled: config.og === true || typeof config.og === 'object',
      directory:
        typeof config.og === 'object'
          ? (config.og.directory ?? 'og').replace(/^\/+|\/+$/gu, '')
          : 'og',
      width: ogDimension(
        typeof config.og === 'object' ? config.og.width : undefined,
        1200,
        'width',
      ),
      height: ogDimension(
        typeof config.og === 'object' ? config.og.height : undefined,
        630,
        'height',
      ),
      ...(typeof config.og === 'object' && config.og.logoSvg !== undefined
        ? { logoSvg: config.og.logoSvg }
        : {}),
      ...(typeof config.og === 'object' && config.og.template !== undefined
        ? { template: config.og.template }
        : {}),
    },
    prerender: config.prerender ?? true,
    search: {
      staticIndex: config.search?.staticIndex ?? true,
    },
    ai: {
      enabled: config.ai !== undefined && config.ai !== false,
      endpoint:
        typeof config.ai === 'object'
          ? (config.ai.endpoint ?? '/api/ai')
          : '/api/ai',
      markdownComponents:
        typeof config.ai === 'object'
          ? (config.ai.markdownComponents ?? {})
          : {},
      webmcp: typeof config.ai === 'object' ? (config.ai.webmcp ?? true) : true,
      ...(skills === undefined ? {} : { skills }),
      webBotAuth: resolveWebBotAuth(
        typeof config.ai === 'object' ? config.ai.webBotAuth : undefined,
      ),
      mcp: resolveMcp(
        typeof config.ai === 'object' ? config.ai.mcp : undefined,
        site,
      ),
    },
    headers: config.headers ?? false,
    redirects: resolveRedirects(config.redirects),
    agentManifest: config.agentManifest ?? seo.agentReadability,
    fonts: {
      sans: Array.isArray(config.fonts?.sans)
        ? config.fonts!.sans!
        : config.fonts?.sans !== undefined
          ? [config.fonts!.sans!]
          : ['Inter', 'sans-serif'],
      mono: Array.isArray(config.fonts?.mono)
        ? config.fonts!.mono!
        : config.fonts?.mono !== undefined
          ? [config.fonts!.mono!]
          : ['JetBrains Mono', 'monospace'],
    },
    frontmatter: {
      ...(config.frontmatter?.extend !== undefined
        ? { extend: config.frontmatter.extend }
        : {}),
    },
    images: {
      optimize: config.images?.optimize ?? false,
      formats: config.images?.formats ?? ['webp', 'avif'],
      sizes: config.images?.sizes ?? [640, 768, 1024, 1280, 1536],
    },
    comments: {
      enabled: config.comments !== false && typeof config.comments === 'object',
      ...(typeof config.comments === 'object'
        ? {
            provider: config.comments.provider,
            repo: config.comments.repo,
            repoId: config.comments.repoId,
            category: config.comments.category,
            categoryId: config.comments.categoryId,
            mapping: config.comments.mapping,
            reactions: config.comments.reactions,
            inputPosition: config.comments.inputPosition,
            theme: config.comments.theme,
            lang: config.comments.lang,
          }
        : {}),
    },
    analytics: {
      enabled:
        config.analytics !== false && typeof config.analytics === 'object',
      ...(typeof config.analytics === 'object'
        ? {
            provider: config.analytics.provider,
            domain: config.analytics.domain,
            apiHost: config.analytics.apiHost,
            measurementId: config.analytics.measurementId,
          }
        : {}),
    },
  }
}
