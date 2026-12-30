---
title: Audit documentation
description: Scan a documentation corpus for content, SEO, link, accessibility, and security issues.
---

# Audit documentation

Run the command directly in a project or monorepo:

```sh
effectpress audit . --content content/docs --base-path /docs
```

Add `--json` for machine-readable CI output. Use `--no-links`, `--no-seo`,
`--no-accessibility`, `--no-performance`, or `--no-security` to skip a category.
The command exits non-zero when the result contains a critical issue.

Use the `audit` export from `@effectpress/cli` for a broader pre-build review than
`effectpress check`:

```ts
import { Effect } from 'effect'

import { audit } from '@effectpress/cli'

const result = await Effect.runPromise(
  audit({
    contentDir: 'content/docs',
    basePath: '/docs',
    locales: ['en', 'es'],
    fallbackLocale: 'en',
  }),
)
```

The audit compiles pages first, then checks duplicate routes, titles and
descriptions, social metadata, keywords, reading length, reading grade,
internal links, heading order, and insecure HTTP links. Each issue includes a
category and impact level: `critical`, `serious`, `moderate`, or `minor`.

## Select checks

Pass these options when a pipeline needs to focus on one area:

| Option               | Scope                                             |
| -------------------- | ------------------------------------------------- |
| `checkLinks`         | Local documentation links and routes              |
| `checkSeo`           | Titles, descriptions, social images, and keywords |
| `checkAccessibility` | Heading hierarchy                                 |
| `checkPerformance`   | Performance-related audit checks                  |
| `checkSecurity`      | Insecure external links                           |

The result is valid when no critical issue is present. Run the audit in CI and
review warnings as part of content changes, not only code changes.
