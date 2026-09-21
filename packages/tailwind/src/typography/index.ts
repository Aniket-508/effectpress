import parser, { type Pseudo } from 'postcss-selector-parser'
import plugin from 'tailwindcss/plugin'

import { deepmerge } from '@fastify/deepmerge'

import * as styles from './styles.js'

export interface Options {
  className?: string

  /** Disable custom table styles. */
  disableRoundedTable?: boolean
}

interface Context {
  className: string
  prefix: (value: string) => string
  modifier?: string | undefined
}

const inWhere = (
  selector: string,
  { className, prefix, modifier }: Context,
): string => {
  const prefixedNot = prefix(`.not-${className}`).slice(1)
  const selectorPrefix = selector.startsWith('>')
    ? `${modifier === 'DEFAULT' ? `.${className}` : `.${className}-${modifier}`} `
    : ''
  const [trailingPseudo, rebuiltSelector] = commonTrailingPseudos(selector)

  if (trailingPseudo !== null)
    return `:where(${selectorPrefix}${rebuiltSelector}):not(:where([class~="${prefixedNot}"],[class~="${prefixedNot}"] *))${trailingPseudo}`

  return `:where(${selectorPrefix}${selector}):not(:where([class~="${prefixedNot}"],[class~="${prefixedNot}"] *))`
}

const configToCss = (
  config: styles.Config = {},
  { className, modifier, prefix }: Context,
) => {
  const updateSelector = (
    key: string,
    value: unknown,
  ): [key: string, value: unknown, object?] => {
    if (Array.isArray(value)) return [key, value]

    if (typeof value === 'object' && value !== null) {
      const nested = Object.values(value).some(
        property => typeof property === 'object',
      )
      if (nested)
        return [
          inWhere(key, { className, modifier, prefix }),
          value,
          Object.fromEntries(
            Object.entries(value).map(([nestedKey, nestedValue]) =>
              updateSelector(nestedKey, nestedValue),
            ),
          ),
        ]

      return [inWhere(key, { className, modifier, prefix }), value]
    }

    return [key, value]
  }

  const css = config.css ?? []
  const mergedCss = Array.isArray(css) ? dm(...css) : css

  return Object.fromEntries(
    Object.entries(mergedCss).map(([key, value]) => updateSelector(key, value)),
  )
}

const dm = deepmerge({ all: true })
const parseSelector = parser()

const commonTrailingPseudos = (
  selector: string,
): readonly [string | null, string] => {
  const ast = parseSelector.astSync(selector)
  const matrix: Array<Array<Pseudo>> = []

  for (const [selectorIndex, selected] of ast.nodes.entries()) {
    for (const [childIndex, child] of [...selected.nodes].reverse().entries()) {
      if (child.type !== 'pseudo' || !child.value.startsWith('::')) break

      matrix[childIndex] = matrix[childIndex] ?? []
      matrix[childIndex][selectorIndex] = child
    }
  }

  const trailingPseudos = parser.selector({ value: '' })

  for (const pseudos of matrix) {
    if (pseudos === undefined) continue
    if (new Set(pseudos.map(pseudo => pseudo.value)).size > 1) break

    for (const pseudo of pseudos) pseudo.remove()
    const first = pseudos[0]
    if (first !== undefined) trailingPseudos.prepend(first)
  }

  return trailingPseudos.nodes.length > 0
    ? [trailingPseudos.toString(), ast.toString()]
    : [null, selector]
}

const SELECTORS = [
  ['headings', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'th'],
  ['h1'],
  ['h2'],
  ['h3'],
  ['h4'],
  ['h5'],
  ['h6'],
  ['p'],
  ['a'],
  ['blockquote'],
  ['figure'],
  ['figcaption'],
  ['strong'],
  ['em'],
  ['kbd'],
  ['code'],
  ['pre'],
  ['ol'],
  ['ul'],
  ['li'],
  ['table'],
  ['thead'],
  ['tr'],
  ['th'],
  ['td'],
  ['img'],
  ['video'],
  ['hr'],
  ['lead', '[class~="lead"]'],
] as const

export const typography: ReturnType<typeof plugin.withOptions<Options>> =
  plugin.withOptions<Options>(
    ({ className = 'fd-prose', ...styleOptions } = {}) =>
      ({ addVariant, addComponents, ...api }) => {
        const prefix = (api as unknown as { prefix: Context['prefix'] }).prefix

        for (const [name, ...values] of SELECTORS) {
          const selected = values.length === 0 ? [name] : values
          addVariant(
            `${className}-${name}`,
            `& :is(${inWhere(selected.join(', '), {
              prefix,
              className,
            })})`,
          )
        }

        addComponents({
          [`.${className}`]: configToCss(
            {
              ...styles.DEFAULT,
              css: [
                ...(styles.DEFAULT.css ?? []),
                styleOptions.disableRoundedTable
                  ? styles.normalTable
                  : styles.roundedTable,
              ],
            },
            { className, modifier: 'DEFAULT', prefix },
          ),
          [`.${className}-sm`]: configToCss(styles.SMALL, {
            className,
            modifier: 'sm',
            prefix,
          }),
        })
      },
  )

export default typography
