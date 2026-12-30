#!/usr/bin/env node

import { Effect } from 'effect'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import {
  type Customization,
  type RegistryComponent,
  addComponents,
  audit,
  check,
  customize,
  eval_,
  formatEvalReport,
  generateTree,
  preview,
} from './index.js'

const help = `effectpress

Usage:
  effectpress check [root] [--content <directory>] [--base-path <path>]
                   [--locales <en,es>] [--fallback-locale <locale>]
  effectpress customize [theme|layout|mdx-components|all] [root]
                    [--output <directory>] [--force]
  effectpress add <callout|cards|files|tabs|accordion|steps|type-table|graph|story>...
              [--output <file>] [--force]
  effectpress tree <directory> [output.mdx|output.tsx] [--hidden]
  effectpress preview [directory|file] [--host <host>] [--port <port>]
  effectpress audit [root] [--content <directory>] [--base-path <path>]
                    [--locales <en,es>] [--fallback-locale <locale>]
                    [--no-links] [--no-seo] [--no-accessibility]
                    [--no-performance] [--no-security] [--json]
  effectpress eval [root] --endpoint <url> [--api-key <key>]
                   [--content <directory>] [--base-path <path>]
                   [--locales <en,es>] [--fallback-locale <locale>]
                   [--concurrency <count>] [--format <json|markdown|html>]
                   [--output <file>]

Commands:
  check  Compile every page and report duplicate routes and broken local links
  customize  Copy project-owned theme, layout, or MDX component source
  add  Install editable Foldkit component views into your project
  tree  Generate a Files component from a directory
  preview  Serve Markdown and deterministic MDX with live reload-on-refresh
  audit  Review content, links, SEO, accessibility, performance, and security
  eval  Evaluate documentation quality with an OpenAI-compatible endpoint
`

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  process.stdout.write(help)
  process.exit(0)
}

if (
  args[0] !== 'check' &&
  args[0] !== 'customize' &&
  args[0] !== 'add' &&
  args[0] !== 'tree' &&
  args[0] !== 'preview' &&
  args[0] !== 'audit' &&
  args[0] !== 'eval'
) {
  process.stderr.write(`${help}\nUnknown command: ${args[0] ?? ''}\n`)
  process.exit(1)
}

const valueAfter = (flag: string): string | undefined => {
  const index = args.indexOf(flag)
  return index === -1 ? undefined : args[index + 1]
}

const localesAfter = (): ReadonlyArray<string> | undefined =>
  valueAfter('--locales')
    ?.split(',')
    .map(locale => locale.trim())
    .filter(Boolean)

const commandRoot = (): string | undefined =>
  args.slice(1).find((argument, index, list) => {
    if (argument.startsWith('-')) return false
    const previous = list[index - 1]
    return ![
      '--content',
      '--base-path',
      '--locales',
      '--fallback-locale',
      '--endpoint',
      '--api-key',
      '--concurrency',
      '--format',
      '--output',
    ].includes(previous ?? '')
  })

if (args[0] === 'audit') {
  try {
    const result = await Effect.runPromise(
      audit({
        ...(commandRoot() === undefined ? {} : { root: commandRoot()! }),
        ...(valueAfter('--content') === undefined
          ? {}
          : { contentDir: valueAfter('--content')! }),
        ...(valueAfter('--base-path') === undefined
          ? {}
          : { basePath: valueAfter('--base-path')! }),
        ...(localesAfter() === undefined ? {} : { locales: localesAfter()! }),
        ...(valueAfter('--fallback-locale') === undefined
          ? {}
          : { fallbackLocale: valueAfter('--fallback-locale')! }),
        checkLinks: !args.includes('--no-links'),
        checkSeo: !args.includes('--no-seo'),
        checkAccessibility: !args.includes('--no-accessibility'),
        checkPerformance: !args.includes('--no-performance'),
        checkSecurity: !args.includes('--no-security'),
      }),
    )
    if (args.includes('--json')) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
    } else {
      for (const issue of result.issues) {
        process.stderr.write(
          `${(issue.impact ?? issue.level).toUpperCase()} ${issue.category} ${issue.file}: ${issue.message}\n`,
        )
      }
      process.stdout.write(
        `${result.valid ? '✓' : '✗'} Audited ${String(result.pages)} documentation pages: ${String(result.summary.critical)} critical, ${String(result.summary.serious)} serious, ${String(result.summary.moderate)} moderate, ${String(result.summary.minor)} minor.\n`,
      )
    }
    process.exit(result.valid ? 0 : 1)
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exit(1)
  }
}

if (args[0] === 'eval') {
  const format = valueAfter('--format') ?? 'markdown'
  if (!['json', 'markdown', 'html'].includes(format)) {
    process.stderr.write(
      `Unknown report format: ${format}. Choose json, markdown, or html.\n`,
    )
    process.exit(1)
  }
  const concurrencyValue = valueAfter('--concurrency')
  const concurrency =
    concurrencyValue === undefined
      ? undefined
      : Number.parseInt(concurrencyValue, 10)
  if (
    concurrency !== undefined &&
    (!Number.isInteger(concurrency) || concurrency <= 0)
  ) {
    process.stderr.write('--concurrency must be a positive integer.\n')
    process.exit(1)
  }
  try {
    const report = await Effect.runPromise(
      eval_({
        ...(commandRoot() === undefined ? {} : { root: commandRoot()! }),
        ...(valueAfter('--content') === undefined
          ? {}
          : { contentDir: valueAfter('--content')! }),
        ...(valueAfter('--base-path') === undefined
          ? {}
          : { basePath: valueAfter('--base-path')! }),
        ...(localesAfter() === undefined ? {} : { locales: localesAfter()! }),
        ...(valueAfter('--fallback-locale') === undefined
          ? {}
          : { fallbackLocale: valueAfter('--fallback-locale')! }),
        ...(valueAfter('--endpoint') === undefined
          ? {}
          : { endpoint: valueAfter('--endpoint')! }),
        ...(valueAfter('--api-key') === undefined
          ? {}
          : { apiKey: valueAfter('--api-key')! }),
        ...(concurrency === undefined ? {} : { concurrency }),
        format: format as 'json' | 'markdown' | 'html',
        ...(valueAfter('--output') === undefined
          ? {}
          : { output: valueAfter('--output')! }),
      }),
    )
    const source = formatEvalReport(
      report,
      format as 'json' | 'markdown' | 'html',
    )
    const output = valueAfter('--output')
    if (output === undefined) process.stdout.write(`${source}\n`)
    else {
      await fs.mkdir(path.dirname(path.resolve(output)), { recursive: true })
      await fs.writeFile(output, source, 'utf8')
      process.stdout.write(`✓ ${output}\n`)
    }
    process.exit(report.failed === 0 ? 0 : 1)
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exit(1)
  }
}

if (args[0] === 'tree') {
  const input = args[1]
  if (input === undefined || input.startsWith('-')) {
    process.stderr.write('tree requires an input directory.\n')
    process.exit(1)
  }
  const output = args[2]?.startsWith('-') ? undefined : args[2]
  try {
    const result = await Effect.runPromise(
      generateTree({
        input,
        ...(output === undefined ? {} : { output }),
        includeHidden: args.includes('--hidden'),
      }),
    )
    if (result.output === undefined) process.stdout.write(result.source)
    else process.stdout.write(`✓ ${result.output}\n`)
    process.exit(0)
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exit(1)
  }
}

if (args[0] === 'add') {
  const allowed: ReadonlyArray<RegistryComponent> = [
    'callout',
    'cards',
    'files',
    'tabs',
    'accordion',
    'steps',
    'type-table',
    'graph',
    'story',
  ]
  const components = args.slice(1).filter((value, index, list) => {
    if (value.startsWith('-')) return false
    return list[index - 1] !== '--output'
  })
  const invalid = components.find(
    component => !allowed.includes(component as RegistryComponent),
  )
  if (invalid !== undefined || components.length === 0) {
    process.stderr.write(
      invalid === undefined
        ? `Choose one of: ${allowed.join(', ')}.\n`
        : `Unknown component: ${invalid}.\n`,
    )
    process.exit(1)
  }
  try {
    const result = await Effect.runPromise(
      addComponents({
        components: components as ReadonlyArray<RegistryComponent>,
        ...(valueAfter('--output') === undefined
          ? {}
          : { output: valueAfter('--output')! }),
        force: args.includes('--force'),
      }),
    )
    process.stdout.write(`✓ ${result.file}\n`)
    process.exit(0)
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exit(1)
  }
}

if (args[0] === 'preview') {
  const input = args[1]?.startsWith('-') ? '.' : (args[1] ?? '.')
  const portValue = valueAfter('--port')
  try {
    const server = await preview({
      input,
      ...(valueAfter('--host') === undefined
        ? {}
        : { host: valueAfter('--host')! }),
      ...(portValue === undefined
        ? {}
        : { port: Number.parseInt(portValue, 10) }),
    })
    process.stdout.write(`Effectpress preview: ${server.url}\n`)
    await new Promise<void>(() => undefined)
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exit(1)
  }
}

const root = args.slice(1).find((argument, index, list) => {
  if (argument.startsWith('-')) return false
  const previous = list[index - 1]
  return ![
    '--content',
    '--base-path',
    '--locales',
    '--fallback-locale',
    '--output',
  ].includes(previous ?? '')
})

if (args[0] === 'customize') {
  const selection = args[1]?.startsWith('-') ? undefined : args[1]
  const allowed: ReadonlyArray<Customization | 'all'> = [
    'theme',
    'layout',
    'mdx-components',
    'all',
  ]
  if (
    selection !== undefined &&
    !allowed.includes(selection as Customization)
  ) {
    process.stderr.write(`Unknown customization: ${selection}\n`)
    process.exit(1)
  }
  const components: ReadonlyArray<Customization> =
    selection === 'all'
      ? ['theme', 'layout', 'mdx-components']
      : selection === undefined
        ? ['theme', 'layout']
        : [selection as Customization]
  const positionalRoot = args
    .slice(selection === undefined ? 1 : 2)
    .find((argument, index, list) => {
      if (argument.startsWith('-')) return false
      return list[index - 1] !== '--output'
    })
  Effect.runPromise(
    customize({
      ...(positionalRoot === undefined ? {} : { root: positionalRoot }),
      ...(valueAfter('--output') === undefined
        ? {}
        : { outputDir: valueAfter('--output')! }),
      components,
      force: args.includes('--force'),
    }),
  ).then(
    result => {
      for (const file of result.files) process.stdout.write(`✓ ${file}\n`)
      if (components.includes('mdx-components'))
        process.stdout.write(
          'Merge customMdxComponents into the registry passed to createDocsProgram.\n',
        )
    },
    error => {
      process.stderr.write(
        `${error instanceof Error ? error.message : String(error)}\n`,
      )
      process.exitCode = 1
    },
  )
} else {
  const locales = localesAfter()

  Effect.runPromise(
    check({
      ...(root === undefined ? {} : { root }),
      ...(valueAfter('--content') === undefined
        ? {}
        : { contentDir: valueAfter('--content')! }),
      ...(valueAfter('--base-path') === undefined
        ? {}
        : { basePath: valueAfter('--base-path')! }),
      ...(locales === undefined ? {} : { locales }),
      ...(valueAfter('--fallback-locale') === undefined
        ? {}
        : { fallbackLocale: valueAfter('--fallback-locale')! }),
    }),
  ).then(
    result => {
      for (const issue of result.issues) {
        process.stderr.write(
          `${issue.level.toUpperCase()} ${issue.file}: ${issue.message}\n`,
        )
      }
      process.stdout.write(
        `${result.valid ? '✓' : '✗'} Checked ${String(result.pages)} documentation pages.\n`,
      )
      if (!result.valid) process.exitCode = 1
    },
    error => {
      process.stderr.write(
        `${error instanceof Error ? error.message : String(error)}\n`,
      )
      process.exitCode = 1
    },
  )
}
