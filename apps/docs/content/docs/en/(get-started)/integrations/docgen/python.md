---
title: Python
description: Generate Markdown reference pages from public Python declarations.
---

# Python

`@effectpress/python` extracts modules, classes, functions, annotations, and
docstrings into normal Effectpress pages.

```ts
import { generateFiles } from '@effectpress/python'

await generateFiles({
  input: './python/example_sdk',
  output: './content/docs/en/python',
  packageName: 'example_sdk',
})
```

## Scope

Treat leading-underscore names as private and keep generated pages focused on the
supported package surface. Use handwritten guides for workflows that cross
several functions or require domain context.

## Verification

Regenerate on every release and run `effectpress check` to catch link collisions or
missing index pages before the static build.
