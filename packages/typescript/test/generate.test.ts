import { compile } from 'effectpress-mdx'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  extractTypeScriptApi,
  generateFilesOnly,
  generateTypeTable,
  transpileTypeScript,
} from '../src/index.js'

describe('TypeScript API generator', () => {
  it('emits documented, compilable pages from declarations', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'effectpress-ts-'))
    const input = path.join(directory, 'api.ts')
    await writeFile(
      input,
      `/** Create a greeting. */
export function greet(name: string): string { return \`Hello \${name}\`; }

/** Runtime options. */
export interface Options { readonly loud?: boolean }
`,
    )
    const files = await generateFilesOnly({
      input,
      output: path.join(directory, 'docs'),
      baseUrl: '/en/docs/typescript',
    })
    expect(files.map(file => file.path)).toEqual([
      'index.mdx',
      'meta.json',
      'greet.mdx',
      'options.mdx',
    ])
    expect(files.find(file => file.path === 'greet.mdx')?.content).toContain(
      'Create a greeting.',
    )
    for (const file of files.filter(file => file.path.endsWith('.mdx')))
      await expect(
        compile(file.content, { filePath: file.path, highlight: false }),
      ).resolves.toBeDefined()
  }, 30_000)

  it('joins companion types and omits very long inferred return types', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'effectpress-ts-'))
    const input = path.join(directory, 'api.ts')
    const members = Array.from(
      { length: 80 },
      (_, index) => `field${String(index)}: ${String(index)}`,
    ).join(',\n')
    await writeFile(
      input,
      `export const Level = { low: 1 }
export type Level = typeof Level
export const createProgram = (name: string) => ({ name, ${members} })
`,
    )

    const declarations = extractTypeScriptApi(input)

    expect(declarations.map(({ name }) => name)).toEqual([
      'createProgram',
      'Level',
    ])
    expect(declarations[0]?.signature).toContain(
      '(name: string) => object /* inferred type omitted:',
    )
    expect(declarations[1]?.signature).toContain('type Level = typeof Level')
  }, 30_000)

  it('keeps overloads, type-first companions, and explicit return types', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'effectpress-ts-'))
    const input = path.join(directory, 'api.ts')
    const fields = Array.from(
      { length: 80 },
      (_, index) => `field${String(index)}: number`,
    ).join('\n')
    await writeFile(
      input,
      `export type Mode = 'on' | 'off'
export const Mode = { on: 'on' }
export function parse(value: string): string
export function parse(value: number): number
export function parse(value: unknown): unknown { return value }
export const load = (): {
${fields}
} => { throw new Error('unused') }
`,
    )

    const signatures = new Map(
      extractTypeScriptApi(input).map(({ name, signature }) => [
        name,
        signature,
      ]),
    )

    expect(signatures.get('Mode')).toContain('type Mode =')
    expect(signatures.get('Mode')).toContain('const Mode:')
    expect(signatures.get('parse')).toContain('value: string')
    expect(signatures.get('parse')).toContain('value: number')
    expect(signatures.get('load')).toContain('field79: number')
  }, 30_000)

  it('keeps same-named exports from modules that share a filename', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'effectpress-ts-'))
    const input = await Promise.all(
      ['a', 'b', 'c'].map(async name => {
        await mkdir(path.join(directory, name))
        const file = path.join(directory, name, 'index.ts')
        await writeFile(file, `export const value = '${name}'\n`)
        return file
      }),
    )

    const files = await generateFilesOnly({
      input,
      output: path.join(directory, 'docs'),
    })

    expect(files.map(file => file.path).slice(2)).toEqual([
      'value.mdx',
      'value-index.mdx',
      'value-index-2.mdx',
    ])
  }, 30_000)

  it('extracts inline type-table properties', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'effectpress-table-'))
    const input = path.join(directory, 'options.ts')
    await writeFile(
      input,
      `export interface Options {
  /** Documentation root. @defaultValue "/docs" */
  readonly basePath?: string
  /** Enable static output. */
  readonly prerender: boolean
}`,
    )

    expect(generateTypeTable(input, 'Options')).toEqual([
      {
        name: 'basePath',
        type: 'string | undefined',
        description: 'Documentation root.',
        default: '"/docs"',
        required: false,
      },
      {
        name: 'prerender',
        type: 'boolean',
        description: 'Enable static output.',
        required: true,
      },
    ])
  })

  it('transpiles synchronized TypeScript examples to JavaScript', () => {
    expect(
      transpileTypeScript(
        'interface User { name: string }\nconst user: User = { name: "Ada" }',
      ),
    ).toBe('const user = { name: "Ada" };')
  })
})
