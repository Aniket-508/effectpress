# Effectpress Tailwind

Tailwind CSS utilities for Effectpress UI.

## Installation

```bash
pnpm add -D @effectpress/tailwind tailwindcss
```

## Typography

Like `@fumadocs/tailwind`, this package is plugin-only. Prebuilt component and
theme CSS belongs to `effectpress-ui/css`.

```css
@import 'tailwindcss';
@import 'effectpress-ui/css/theme.css';
@plugin '@effectpress/tailwind/typography';
```

The plugin generates `fd-prose`, `fd-prose-sm`, element variants such as
`fd-prose-headings`, and the `not-fd-prose` escape hatch. Options follow the
Tailwind v4 `@plugin` block syntax:

```text
@plugin '@effectpress/tailwind/typography' {
  className: article;
  disableRoundedTable: true;
}
```

Import `effectpress-ui/css/preset.css` instead when the application does not run
Tailwind.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/ui/theme).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
