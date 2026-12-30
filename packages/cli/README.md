# Effectpress CLI

Authoring, validation, customization, tree, component, and preview commands for Effectpress.

## Installation

```bash
pnpm add -D @effectpress/cli
```

## Usage

```bash
pnpm effectpress check
pnpm effectpress audit --json
pnpm effectpress eval --endpoint "$EFFECTPRESS_AI_ENDPOINT" --output docs-eval.md
pnpm effectpress add callout tabs
pnpm effectpress tree
pnpm effectpress preview
```

The command implementations, including `audit`, `eval_`, and
`formatEvalReport`, are also exported for programmatic use.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/cli).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
