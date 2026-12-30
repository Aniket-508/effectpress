# Effectpress UI

Foldkit-native documentation layouts, navigation, and deterministic Markdown components.

## Installation

```bash
pnpm add effectpress-ui foldkit effect
```

## Usage

The main `effectpress` package configures Effectpress UI automatically. Install this package directly when composing custom Foldkit programs from the exported layout and Markdown views.

Import the prebuilt theme and component styles in applications that do not
compile Tailwind:

```css
@import 'effectpress-ui/css/preset.css';
```

The deterministic renderer includes the full Effectpress component set and Blume
authoring aliases such as `CardGroup`, `AccordionItem`, `Tree`, `ColorRow`,
`CodeGroup`, `Frame`, `Icon`, and `Badge`. Aliases use the same
Fumadocs-compatible Effectpress markup and styling as canonical component names;
they do not install a separate Blume theme.

Document titles include Copy page, a nested Markdown/GitHub/chat/MCP/export
menu, and compact previous/next controls. An expandable Good/Bad feedback form
and a full previous/next footer pager appear at the end of each page unless the
application sets `feedback: false`.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/ui).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
