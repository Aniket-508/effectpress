interface ReleaseContentFile {
  readonly path: string
  readonly source: string
  readonly locale?: string
  readonly lastModified?: string
}

interface ReleaseContentAdapter {
  readonly name: string
  readonly load: () => Promise<ReadonlyArray<ReleaseContentFile>>
}

interface GitHubRelease {
  readonly id?: number
  readonly tag_name?: string
  readonly name?: string | null
  readonly body?: string | null
  readonly html_url?: string
  readonly draft?: boolean
  readonly prerelease?: boolean
  readonly created_at?: string
  readonly published_at?: string | null
}

export interface GitHubReleasesOptions {
  readonly owner: string
  readonly repo: string
  readonly name?: string
  /** Directory added before generated release files. Defaults to `changelog`. */
  readonly baseDir?: string
  readonly locale?: string
  readonly drafts?: boolean
  readonly prereleases?: boolean
  /** Maximum releases to load, from 1 to 100. Defaults to 100. */
  readonly limit?: number
  /** GitHub token; defaults to `GITHUB_TOKEN`. */
  readonly token?: string
  /** Injectable fetch implementation for tests and custom runtimes. */
  readonly fetch?: typeof fetch
}

const slugify = (value: string): string => {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
  return slug.length === 0 ? 'release' : slug
}

const quote = (value: string): string => JSON.stringify(value)

const releaseDescription = (release: GitHubRelease, title: string): string => {
  const firstParagraph = (release.body ?? '')
    .split(/\n\s*\n/u)
    .map(value => value.replace(/^#+\s*/gmu, '').trim())
    .find(Boolean)
  return (firstParagraph ?? `Release notes for ${title}.`)
    .replace(/\s+/gu, ' ')
    .slice(0, 240)
}

const releaseSource = (release: GitHubRelease): string => {
  const version = release.tag_name ?? String(release.id ?? 'release')
  const title = release.name?.trim() || version
  const publishedAt = release.published_at ?? release.created_at
  const body = release.body?.trim() ?? ''
  const frontmatter = [
    '---',
    `title: ${quote(title)}`,
    `description: ${quote(releaseDescription(release, title))}`,
    `tags: [${quote('release')}${release.prerelease ? `, ${quote('prerelease')}` : ''}]`,
    'data:',
    `  type: ${quote('changelog')}`,
    `  version: ${quote(version)}`,
    ...(publishedAt === undefined
      ? []
      : [`  publishedAt: ${quote(publishedAt)}`]),
    ...(release.html_url === undefined
      ? []
      : [`  url: ${quote(release.html_url)}`]),
    '---',
    '',
    `# ${title}`,
    '',
    body.length === 0 ? `Release ${version}.` : body,
    '',
  ]
  return frontmatter.join('\n')
}

/** Materializes GitHub Releases as deterministic changelog Markdown files. */
export const githubReleases = (
  options: GitHubReleasesOptions,
): ReleaseContentAdapter => ({
  name: options.name ?? 'github-releases',
  async load(): Promise<ReadonlyArray<ReleaseContentFile>> {
    const owner = options.owner.trim()
    const repo = options.repo.trim()
    if (owner.length === 0 || repo.length === 0)
      throw new TypeError(
        'GitHub Releases requires a non-empty owner and repo.',
      )
    const limit = options.limit ?? 100
    if (!Number.isInteger(limit) || limit < 1 || limit > 100)
      throw new TypeError(
        'GitHub Releases limit must be an integer from 1 to 100.',
      )
    const fetchRelease = options.fetch ?? fetch
    const token =
      options.token ??
      (
        globalThis as typeof globalThis & {
          readonly process?: {
            readonly env?: Record<string, string | undefined>
          }
        }
      ).process?.env?.GITHUB_TOKEN
    const response = await fetchRelease(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases?per_page=${String(limit)}`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'effectpress-content',
          ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
        },
      },
    )
    if (!response.ok)
      throw new Error(
        `GitHub Releases request failed with ${String(response.status)} ${response.statusText}.`,
      )
    const value: unknown = await response.json()
    if (!Array.isArray(value))
      throw new TypeError('GitHub Releases returned an invalid response.')
    const baseDir = (options.baseDir ?? 'changelog').replace(/^\/+|\/+$/gu, '')
    return (value as GitHubRelease[])
      .filter(release => options.drafts === true || release.draft !== true)
      .filter(
        release => options.prereleases === true || release.prerelease !== true,
      )
      .slice(0, limit)
      .map(release => {
        const version = release.tag_name ?? String(release.id ?? 'release')
        const file = `${slugify(version)}.md`
        const lastModified = release.published_at ?? release.created_at
        return {
          path: baseDir.length === 0 ? file : `${baseDir}/${file}`,
          source: releaseSource(release),
          ...(options.locale === undefined ? {} : { locale: options.locale }),
          ...(lastModified === undefined ? {} : { lastModified }),
        }
      })
  },
})
