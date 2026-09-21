---
title: Theme
description: Configure Foldocs colors, typography, dimensions, and dark mode without forking UI code.
icon: palette
---

# Theme

Foldocs exposes stable CSS variables for the visual system and uses the same
tokens across layouts and Markdown components.

## Core tokens

```css
:root {
  --fd-primary: #163a2d;
  --fd-background: #ffffff;
  --fd-foreground: #1f1f24;
  --fd-sidebar-width: 16rem;
  --fd-toc-width: 16.75rem;
  --fd-radius: 0.625rem;
}

.dark {
  --fd-primary: #8dd8b8;
  --fd-background: #1d1b20;
}
```

## Initial theme

The generated HTML applies the saved or system theme before the application
mounts. Keep this inline bootstrap when customizing the shell so a dark page does
not flash light during refresh.

## Document typography

Foldocs follows the same package boundary as Fumadocs:
[`@fumadocs/tailwind`](https://github.com/fuma-nama/fumadocs/tree/dev/packages/tailwind)
contains only the Tailwind typography plugin, while `foldocs-ui/css` owns the
prebuilt theme and component styles. The `.fd-prose` wrapper uses the Fumadocs
prose scale, including 400-weight body text, 500-weight strong text, and
600-weight section headings.

Importing the preset is enough for the standard application:

```css
@import 'foldocs-ui/css/preset.css';
```

Use `fd-prose-sm` beside `fd-prose` for compact rendered content. Wrap a custom
component in `not-fd-prose` when it should not inherit document typography.

### Tailwind CSS v4

Projects that already compile Tailwind can load Foldocs typography as a plugin:

```css
@import 'tailwindcss';
@import 'foldocs-ui/css/theme.css';
@plugin '@foldocs/tailwind/typography';
```

The plugin generates element variants such as `fd-prose-headings` and supports
the same `className` and `disableRoundedTable` options as Fumadocs. Tailwind
remains an optional peer dependency; the default Foldocs Vite application does
not need to install or execute it.

The standard UI preset includes equivalent low-specificity document typography
for Tailwind-free applications.

## Project ownership

Run `foldocs customize theme` to create an override file under `src/foldocs`.
Upgrade package CSS independently and keep brand decisions in the application.
