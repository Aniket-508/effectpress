import { Option } from 'effect'
import {
  type NavigationNode,
  type PageManifestEntry,
  defaultUiTranslations,
} from 'effectpress-core'
import type { CompiledPage } from 'effectpress-mdx'
import type { Html, HtmlBuilder } from 'foldkit/html'
import { Scene } from 'foldkit/test'
import { describe, expect, it } from 'vitest'

import { Dialog, Menu } from '@foldkit/ui'

import {
  docsLayout,
  githubDocumentUrl,
  initAiDialog,
  initDocsMenu,
  initLandingCopyTooltip,
  initLanguageMenu,
  initSearchDialog,
  initSidebarDialog,
  landingLayout,
  pageOpenMenuId,
} from '../src/layout.js'

const TestPageOpenMenu = Menu.create<string>()

const renderLayout = <Message>(
  toView: (h: HtmlBuilder<Message>) => Html,
  resolvePageMenu = false,
): Html => {
  let rendered: Html = null
  Scene.scene(
    {
      update: (model: null, _message: Message) => [model, []] as const,
      view: (_model: null, h: HtmlBuilder<Message>) => toView(h),
    },
    Scene.given(null),
    ...(resolvePageMenu
      ? [
          Scene.Mount.resolveAll(
            [Menu.PortalMenuBackdrop, Menu.CompletedPortalMenuBackdrop()],
            [Menu.AnchorMenu, Menu.CompletedAnchorMenu()],
          ),
        ]
      : []),
    Scene.tap(simulation => {
      rendered = simulation.html
    }),
  )
  return rendered
}

describe('landing layout', () => {
  it('uses custom hero copy and selected sections', () => {
    const rendered = renderLayout<string>(h =>
      landingLayout<string>(
        {
          site: {
            title: 'Example',
            githubUrl: 'https://github.com/example/docs',
          },
          landing: {
            sections: ['hero', 'cta'],
            headline: 'Own your docs.',
            description: 'A small and deliberate landing page.',
            command: 'pnpm create effectpress@latest example',
            footer: {
              author: 'Aniket',
              copyright: '© 2026 Tarkaworks',
              twitterUrl: 'https://x.com/tarkaworks',
            },
          },
          docsUrl: '/docs',
          homeUrl: '/',
          locales: [
            {
              locale: 'en',
              name: 'English',
              dir: 'ltr',
              href: '/',
              current: true,
            },
          ],
          currentLocale: 'en',
          headerLanguageMenu: initLanguageMenu('test-landing-language'),
          theme: 'light',
          themePreference: 'system',
          copiedText: '',
          copyTooltip: initLandingCopyTooltip(),
          searchOpen: false,
          searchDialog: initSearchDialog(),
          searchQuery: '',
          searchResults: [],
          searchLoading: false,
          searchError: '',
          activeSearchResultIndex: -1,
          availableSearchTags: [],
          selectedSearchTags: [],
          bannerDismissed: false,
          translations: defaultUiTranslations,
          actions: {
            toggleSearch: 'toggle-search',
            closeSearch: 'close-search',
            updateSearch: () => 'update-search',
            searchKeyDown: () => 'search-key',
            selectSearchResult: () => 'select-result',
            toggleSearchTag: () => 'toggle-tag',
            gotSearchDialogMessage: () => 'search-dialog',
            selectTheme: () => 'select-theme',
            copyText: () => 'copy-text',
            gotCopyTooltipMessage: () => 'copy-tooltip',
            openExternal: () => 'open-external',
            dismissBanner: 'dismiss-banner',
            gotHeaderLanguageMenuMessage: () => 'language-menu',
          },
        },
        h,
      ),
    )
    if (rendered === null) throw new Error('Landing layout was not rendered.')
    const text = Scene.textContent(rendered)
    expect(text).toContain('Own your docs.')
    expect(text).toContain('pnpm create effectpress@latest example')
    expect(text).toContain('Start writing.')
    expect(text).toContain('Built by Aniket.')
    expect(text).toContain('The source code is available on GitHub.')
    expect(text).toContain('© 2026 Tarkaworks')
    expect(text).not.toContain('Batteries included.')
  })
})

describe('documentation layout', () => {
  it('distinguishes section headings, folder dropdowns, and page context', () => {
    const page: CompiledPage = {
      frontmatter: {
        title: 'Install with pnpm',
        description: 'Install the package.',
      },
      document: {
        blocks: [
          {
            _tag: 'Paragraph',
            content: [{ _tag: 'Text', value: 'Page content.' }],
          },
        ],
      },
      toc: [],
      source: '# Install with pnpm',
      plainText: 'Install with pnpm Page content.',
    }
    const metadata = {
      id: 'manual-installation/pnpm.mdx',
      slug: 'manual-installation/pnpm',
      url: '/docs/manual-installation/pnpm',
      file: 'content/docs/manual-installation/pnpm.mdx',
      navigationPath: 'manual-installation/pnpm.mdx',
      frontmatter: page.frontmatter,
      toc: page.toc,
      plainText: page.plainText,
    }
    const navigation: ReadonlyArray<NavigationNode> = [
      { _tag: 'Separator', label: 'Introduction' },
      {
        _tag: 'Folder',
        label: 'Manual installation',
        icon: 'package',
        segment: 'manual-installation',
        directory: 'manual-installation',
        defaultOpen: true,
        collapsible: true,
        root: false,
        index: {
          _tag: 'Page',
          label: 'Manual installation',
          url: '/docs/manual-installation',
          page: {
            ...metadata,
            id: 'manual-installation/index.md',
            slug: 'manual-installation',
            url: '/docs/manual-installation',
            navigationPath: 'manual-installation/index.md',
            frontmatter: { title: 'Manual installation', index: true },
          },
        },
        children: [
          {
            _tag: 'Page',
            label: 'Install with pnpm',
            url: metadata.url,
            page: metadata,
          },
        ],
      },
    ]
    const adjacent = (title: string, url: string) =>
      ({
        ...metadata,
        id: title,
        slug: title.toLowerCase(),
        url,
        frontmatter: { title },
        load: async () => ({ default: page }),
      }) satisfies PageManifestEntry<CompiledPage>
    const rendered = renderLayout<string>(
      h =>
        docsLayout<string>(
          {
            site: {
              title: 'Example',
              baseUrl: 'https://example.com',
              githubUrl: 'https://github.com/example/docs',
              icons: {
                package:
                  '<svg viewBox="0 0 24 24" data-custom-icon="true"></svg>',
              },
            },
            navigation,
            tabs: [],
            currentUrl: metadata.url,
            page,
            lastModified: '2026-08-09T00:00:00.000Z',
            next: adjacent('Install with npm', '/docs/manual-installation/npm'),
            sidebarOpen: false,
            sidebarDialog: initSidebarDialog(),
            collapsedSidebarGroups: [],
            activeTocId: '',
            mobileTocOpen: false,
            narrowViewport: false,
            theme: 'light',
            themePreference: 'system',
            docsUrl: '/docs',
            homeUrl: '/',
            locales: [
              {
                locale: 'en',
                name: 'English',
                dir: 'ltr',
                href: '/',
                current: true,
              },
            ],
            currentLocale: 'en',
            headerLanguageMenu: initLanguageMenu('test-header-language'),
            sidebarLanguageMenu: initLanguageMenu('test-sidebar-language'),
            pageOpenMenu: TestPageOpenMenu.open(
              initDocsMenu(pageOpenMenuId),
            )[0],
            pageActionSubmenu: 'chat',
            markdownUrl: '/docs/manual-installation/pnpm.md',
            markdownEnabled: true,
            ai: {
              open: true,
              input: 'How do I install it?',
              loading: false,
              error: '',
              messages: [
                {
                  role: 'assistant',
                  content: 'Use pnpm add.',
                  sources: [
                    {
                      title: 'Installation',
                      url: '/docs/manual-installation/pnpm',
                    },
                  ],
                },
              ],
            },
            aiDialog: Dialog.open(initAiDialog())[0],
            footer: {
              author: 'Aniket',
              copyright: '© 2026 Tarkaworks',
              twitterUrl: 'https://x.com/tarkaworks',
            },
            copyMarkdownStatus: 'idle',
            copiedText: '',
            bannerDismissed: false,
            feedbackStatus: 'idle',
            feedbackOpinion: 'positive',
            feedbackMessage: 'The example was clear.',
            feedbackSubmissionUrl: '',
            searchOpen: false,
            searchDialog: initSearchDialog(),
            searchQuery: '',
            searchResults: [],
            searchLoading: false,
            searchError: '',
            activeSearchResultIndex: -1,
            availableSearchTags: [],
            selectedSearchTags: [],
            translations: defaultUiTranslations,
            actions: {
              toggleSidebar: 'toggle-sidebar',
              closeSidebar: 'close-sidebar',
              toggleSidebarGroup: () => 'toggle-group',
              setMobileTocOpen: () => 'toggle-toc',
              selectToc: () => 'select-toc',
              selectTheme: () => 'select-theme',
              copyMarkdown: 'copy-markdown',
              copyText: () => 'copy-text',
              exportPdf: 'export-pdf',
              exportEpub: 'export-epub',
              dismissBanner: 'dismiss-banner',
              openImage: () => 'open-image',
              closeImage: 'close-image',
              selectFeedback: () => 'select-feedback',
              updateFeedbackMessage: () => 'update-feedback-message',
              submitFeedback: 'submit-feedback',
              resetFeedback: 'reset-feedback',
              openAi: 'open-ai',
              closeAi: 'close-ai',
              updateAiInput: () => 'update-ai-input',
              submitAi: 'submit-ai',
              gotAiDialogMessage: () => 'ai-dialog',
              toggleSearch: 'toggle-search',
              closeSearch: 'close-search',
              updateSearch: () => 'update-search',
              searchKeyDown: () => 'search-key',
              selectSearchResult: () => 'select-result',
              toggleSearchTag: () => 'toggle-tag',
              gotSearchDialogMessage: () => 'search-dialog',
              gotSidebarDialogMessage: () => 'sidebar-dialog',
              gotHeaderLanguageMenuMessage: () => 'header-language-menu',
              gotSidebarLanguageMenuMessage: () => 'sidebar-language-menu',
              gotPageOpenMenuMessage: () => 'page-open-menu',
              setPageActionSubmenu: () => 'page-action-submenu',
            },
          },
          h,
        ),
      true,
    )
    if (rendered === null)
      throw new Error('Documentation layout was not rendered.')
    const text = Scene.textContent(rendered)
    const article = Option.getOrThrow(Scene.find(rendered, '.fd-article'))

    expect(text).toContain('Introduction')
    expect(text).toContain('Manual installation')
    expect(text).toContain('Copy page')
    expect(text).toContain('View as Markdown')
    expect(text).toContain('Open in Chat')
    expect(text).toContain('Open in v0')
    expect(text).toContain('Export')
    const pageMenu = Option.getOrThrow(
      Scene.find(rendered, '.fd-page-open-menu'),
    )
    const pageMenuText = Scene.textContent(pageMenu)
    expect(pageMenuText.startsWith('View as Markdown')).toBe(true)
    expect(pageMenuText).not.toContain('Copy page')
    expect(pageMenuText).not.toContain('Ask AI')
    expect(pageMenuText).not.toContain('Export to EPUB')
    expect(Option.isNone(Scene.find(pageMenu, '.fd-page-menu-separator'))).toBe(
      true,
    )
    expect(Option.isNone(Scene.find(pageMenu, '.fd-page-open-external'))).toBe(
      true,
    )
    expect(text).toContain('Use pnpm add.')
    expect(Option.isSome(Scene.find(rendered, '.fd-ai-dialog'))).toBe(true)
    expect(Option.isSome(Scene.find(rendered, '.fd-page-nav'))).toBe(true)
    expect(Scene.findAll(rendered, '.fd-page-nav-button')).toHaveLength(1)
    expect(
      Option.isNone(Scene.find(rendered, '.fd-page-nav-placeholder')),
    ).toBe(true)
    expect(Option.isSome(Scene.find(rendered, '.fd-page-copy-group'))).toBe(
      true,
    )
    expect(Option.isSome(Scene.find(rendered, '.fd-pager'))).toBe(true)
    expect(Option.isSome(Scene.find(rendered, '.fd-feedback'))).toBe(true)
    expect(Option.isSome(Scene.find(rendered, '.fd-feedback-form'))).toBe(true)
    const feedbackOffset = text.indexOf('How is this guide?')
    const lastUpdatedOffset = text.indexOf('Last updated')
    const footerPagerOffset = text.lastIndexOf('Next')
    const siteFooterOffset = text.indexOf('Built by')
    expect(feedbackOffset).toBeGreaterThan(-1)
    expect(lastUpdatedOffset).toBeGreaterThan(feedbackOffset)
    expect(footerPagerOffset).toBeGreaterThan(lastUpdatedOffset)
    expect(siteFooterOffset).toBeGreaterThan(footerPagerOffset)
    expect(Option.isSome(Scene.find(rendered, '.fd-sidebar-section'))).toBe(
      true,
    )
    expect(Option.isSome(Scene.find(rendered, '.fd-sidebar-folder'))).toBe(true)
    expect(
      Option.isSome(Scene.find(rendered, '.fd-sidebar-folder-active')),
    ).toBe(false)
    expect(
      Option.isSome(Scene.find(rendered, '.fd-sidebar-folder-index')),
    ).toBe(true)
    expect(
      Option.isSome(Scene.find(rendered, '.fd-sidebar-folder-toggle')),
    ).toBe(false)
    expect(Option.isSome(Scene.find(rendered, '.fd-sidebar-chevron'))).toBe(
      true,
    )
    expect(Option.isSome(Scene.find(rendered, '.fd-navigation-icon'))).toBe(
      true,
    )
    expect(Scene.textContent(article)).toContain('Manual installation')
    expect(Scene.textContent(article)).not.toContain('Introduction')
    expect(Scene.textContent(article)).not.toContain('Built by Aniket')
    expect(text).toContain('Built by Aniket.')
    expect(text).toContain('The source code is available on GitHub.')
    expect(text).toContain('© 2026 Tarkaworks')
    expect(
      githubDocumentUrl(
        {
          title: 'Example',
          githubUrl: 'https://github.com/example/docs',
        },
        navigation,
        metadata.url,
      ),
    ).toBe(
      'https://github.com/example/docs/blob/main/content/docs/manual-installation/pnpm.mdx',
    )
    expect(
      githubDocumentUrl(
        {
          title: 'Example',
          githubUrl: 'https://github.com/example/docs',
          githubContentPath: 'apps/docs/content/docs',
        },
        [
          {
            _tag: 'Page',
            label: 'Quick Start',
            url: '/docs',
            page: {
              ...metadata,
              id: 'en/(get-started)/index.mdx',
              slug: '',
              url: '/docs',
              file: '',
            },
          },
        ],
        '/docs',
      ),
    ).toBe(
      'https://github.com/example/docs/blob/main/apps/docs/content/docs/en/(get-started)/index.mdx',
    )
  })
})
