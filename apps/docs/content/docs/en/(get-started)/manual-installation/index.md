---
title: Manual installation
description: Add Effectpress to an existing Foldkit and Vite application.
icon: wrench
index: true
---

# Manual installation

Use manual installation when a Foldkit application already exists or when you
want to choose each package yourself. New documentation sites should normally
start with `pnpm create effectpress`.

## Required packages

Install `effectpress`, `foldkit`, `@foldkit/ui`, `effect`, and `@effect/platform-browser`. Add
`@effectpress/vite` and `@foldkit/vite-plugin` as development dependencies.

These are Foldkit 0.x packages. Do not replace them with `effect/ui`; see
[Foldkit and Effect UI](/en/docs/effect-ui).

## Required files

Create `effectpress.config.ts`, add the two Vite plugins, mount the generated Foldkit
program from `src/entry.ts`, and place localized content under
`content/docs/<locale>`. The package-manager pages contain ready-to-run commands.

## Required configuration

Set the content directory, route base, locales, site metadata, and landing-page
copy in `effectpress.config.ts`. Keep browser-safe configuration separate from build
credentials.
