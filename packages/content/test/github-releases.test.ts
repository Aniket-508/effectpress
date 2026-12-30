import { describe, expect, it } from 'vitest'

import { githubReleases } from '../src/index.js'

describe('githubReleases', () => {
  it('materializes published releases as changelog pages', async () => {
    const requests: Array<{ url: string; headers: Headers }> = []
    const source = githubReleases({
      owner: 'acme',
      repo: 'sdk',
      token: 'secret',
      locale: 'en',
      fetch: (input, init) => {
        requests.push({
          url: String(input),
          headers: new Headers(init?.headers),
        })
        return Promise.resolve(
          new Response(
            JSON.stringify([
              {
                id: 2,
                tag_name: 'v2.0.0',
                name: 'Version 2',
                body: 'A faster release.\n\n## Changes\n\n- Improved output.',
                html_url: 'https://github.com/acme/sdk/releases/tag/v2.0.0',
                published_at: '2026-08-08T00:00:00Z',
                draft: false,
                prerelease: false,
              },
              {
                id: 3,
                tag_name: 'v3.0.0-beta.1',
                prerelease: true,
              },
              { id: 4, tag_name: 'v4.0.0', draft: true },
            ]),
            { status: 200 },
          ),
        )
      },
    })

    const files = await source.load()
    expect(files).toHaveLength(1)
    expect(files[0]).toMatchObject({
      path: 'changelog/v2.0.0.md',
      locale: 'en',
      lastModified: '2026-08-08T00:00:00Z',
    })
    expect(files[0]?.source).toContain('title: "Version 2"')
    expect(files[0]?.source).toContain('type: "changelog"')
    expect(files[0]?.source).toContain('- Improved output.')
    expect(requests[0]?.url).toContain('/repos/acme/sdk/releases?per_page=100')
    expect(requests[0]?.headers.get('authorization')).toBe('Bearer secret')
  })

  it('validates limits and reports GitHub failures', async () => {
    await expect(
      githubReleases({ owner: 'acme', repo: 'sdk', limit: 0 }).load(),
    ).rejects.toThrow(/limit must be an integer/iu)
    await expect(
      githubReleases({
        owner: 'acme',
        repo: 'sdk',
        fetch: () =>
          Promise.resolve(
            new Response('rate limited', {
              status: 403,
              statusText: 'Forbidden',
            }),
          ),
      }).load(),
    ).rejects.toThrow(/403 Forbidden/iu)
  })
})
