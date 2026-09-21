---
title: Evaluate documentation
description: Run AI-backed quality checks for accuracy, completeness, clarity, consistency, and examples.
---

# Evaluate documentation

Run an evaluation from the command line and write a report:

```sh
foldocs eval . \
  --endpoint "$FOLDOCS_AI_ENDPOINT" \
  --format markdown \
  --output reports/docs-eval.md
```

The command also reads `FOLDOCS_AI_ENDPOINT` and `FOLDOCS_AI_API_KEY`, supports
`--concurrency`, and exits non-zero when any evaluation fails its threshold.

The `eval_` export from `@foldocs/cli` sends compiled page content to an
OpenAI-compatible endpoint and produces scores and suggestions:

```ts
import { Effect } from 'effect'

import { eval_, formatEvalReport } from '@foldocs/cli'

const report = await Effect.runPromise(
  eval_({
    endpoint: process.env.FOLDOCS_AI_ENDPOINT,
    apiKey: process.env.FOLDOCS_AI_API_KEY,
    format: 'markdown',
  }),
)

const markdown = formatEvalReport(report, 'markdown')
```

The default evaluation suite covers technical accuracy, API completeness,
readability, style consistency, and code examples. A score of 70 or higher is
considered passing for an individual test.

## Options

| Option        | Meaning                                            |
| ------------- | -------------------------------------------------- |
| `endpoint`    | AI endpoint; defaults to `FOLDOCS_AI_ENDPOINT`     |
| `apiKey`      | Bearer token; defaults to `FOLDOCS_AI_API_KEY`     |
| `concurrency` | Maximum pages evaluated at once, default `3`       |
| `format`      | Report format: `json`, `markdown`, or `html`       |
| `output`      | Destination path used by the command-line workflow |

Use a dedicated documentation model or proxy endpoint that accepts a
`messages` payload and returns a response under
`choices[0].message.content`. Do not commit API keys or generated reports that
contain private documentation.
