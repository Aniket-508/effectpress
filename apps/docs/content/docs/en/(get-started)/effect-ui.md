---
title: Foldkit and Effect UI
description: What Foldkit's move into Effect means for Effectpress sites today.
icon: rocket
---

# Foldkit and Effect UI

[Foldkit has joined Effect](https://foldkit.dev/blog/foldkit-joins-effect). It is
becoming Effect's full-stack application framework, and its frontend work
continues as [Effect UI](https://ui.effect.website/), which is in public preview.

## Where Effectpress stands

Effectpress intends to follow Foldkit to Effect UI. It has not moved yet: every
current release runs on Foldkit 0.x, and the examples in these docs use the
Foldkit 0.x API.

|             | Foldkit 0.x                      | Effect UI                              |
| ----------- | -------------------------------- | -------------------------------------- |
| Import from | `foldkit`, `@foldkit/ui`         | `effect/ui`, `effect/ui/html`          |
| Ships in    | Its own packages                 | The `effect` package, from version 4.2 |
| Status      | Critical fixes for existing apps | Public preview, marked experimental    |
| Effectpress | Required                         | Not supported yet                      |

## Existing sites

You do not need to change anything. Foldkit's maintainers plan to keep fixing
critical bugs in 0.x at least until Effect UI ships with an upgrade guide.

:::Aside{type="warning"}
Effect UI is a new API, not a renamed package. Replacing `foldkit` with
`effect/ui` in an Effectpress site will break it. Keep `foldkit`, `@foldkit/ui`,
and `effect` on the versions that Effectpress lists as peer dependencies.
:::

## New sites

Foldkit's maintainers no longer recommend starting new projects on Foldkit 0.x.
A new Effectpress site still uses it, so weigh that before you begin:

- Markdown and MDX content does not import Foldkit, so it is the most portable
  part of a site.
- Custom islands, layouts, and landing sections are Foldkit views. Expect to
  rewrite those when Effectpress moves to Effect UI, and keep them small.
