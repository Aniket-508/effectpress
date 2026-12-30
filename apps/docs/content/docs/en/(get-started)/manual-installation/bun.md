---
title: Install with bun
description: Install Effectpress in an existing Foldkit application with Bun.
---

# Install with bun

## Runtime packages

Install runtime packages:

```sh
bun add effectpress foldkit @foldkit/ui effect @effect/platform-browser
```

## Build packages

Install the build integrations:

```sh
bun add --dev @effectpress/vite @foldkit/vite-plugin vite typescript
```

## Start Vite

Run `bunx vite` after adding the Effectpress and Foldkit plugins to `vite.config.ts`.
