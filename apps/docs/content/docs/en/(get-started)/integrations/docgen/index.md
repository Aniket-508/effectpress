---
title: Language references
description: Generate API reference pages from TypeScript declarations and Python modules.
index: true
---

# Language references

Effectpress includes focused generators for TypeScript and Python. Each generator
extracts public declarations and writes ordinary documentation files instead of
introducing a second rendering system.

## Available generators

- `@effectpress/typescript` documents exported types, interfaces, functions, and
  compile options from TypeScript sources.
- `@effectpress/python` documents public modules, classes, functions, and signatures.

## Generation workflow

Generate into a dedicated reference directory, review the result, and run
`effectpress check`. Use stable source paths and avoid mixing handwritten files into
the generated directory so stale files can be removed safely.

## Custom prose

Keep conceptual guidance in handwritten pages and link to generated API pages.
Reference generation is best at exact signatures; it should not replace examples,
architecture decisions, or migration guidance.
