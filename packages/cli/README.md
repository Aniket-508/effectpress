# Foldocs CLI

Authoring, validation, customization, tree, component, and preview commands for Foldocs.

## Installation

```bash
pnpm add -D @foldocs/cli
```

## Usage

```bash
pnpm foldocs check
pnpm foldocs audit --json
pnpm foldocs eval --endpoint "$FOLDOCS_AI_ENDPOINT" --output docs-eval.md
pnpm foldocs add callout tabs
pnpm foldocs tree
pnpm foldocs preview
```

The command implementations, including `audit`, `eval_`, and
`formatEvalReport`, are also exported for programmatic use.

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs/cli).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
