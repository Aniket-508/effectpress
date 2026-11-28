---
title: Effectpress CLI
description: Scaffold applications, validate content, and generate owned customization files.
---

# Effectpress CLI

The Effectpress command-line tools cover two stages of the documentation lifecycle:
`create-effectpress` scaffolds a complete Foldkit application, and `effectpress`
validates or customizes an existing site.

## Commands

| Command                   | Purpose                                       |
| ------------------------- | --------------------------------------------- |
| `pnpm create effectpress` | Generate a new application                    |
| `effectpress check`       | Compile content and validate local links      |
| `effectpress customize`   | Copy stable project-owned customization files |

Commands return non-zero exit codes for invalid input, compiler failures, or
validation errors, making them suitable for CI.

## Exit behavior

Invalid configuration, compilation failures, broken links, and unsafe overwrite
attempts return non-zero exit codes with actionable file diagnostics.

## Workspace targeting

Commands default to the current project. Positional roots and output options let
monorepos run validation or customization from a central task.
