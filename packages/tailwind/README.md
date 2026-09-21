# Foldocs Tailwind

Tailwind CSS utilities for Foldocs UI.

## Installation

```bash
pnpm add -D @foldocs/tailwind tailwindcss
```

## Typography

Like `@fumadocs/tailwind`, this package is plugin-only. Prebuilt component and
theme CSS belongs to `foldocs-ui/css`.

```css
@import 'tailwindcss';
@import 'foldocs-ui/css/theme.css';
@plugin '@foldocs/tailwind/typography';
```

The plugin generates `fd-prose`, `fd-prose-sm`, element variants such as
`fd-prose-headings`, and the `not-fd-prose` escape hatch. Options follow the
Tailwind v4 `@plugin` block syntax:

```text
@plugin '@foldocs/tailwind/typography' {
  className: article;
  disableRoundedTable: true;
}
```

Import `foldocs-ui/css/preset.css` instead when the application does not run
Tailwind.

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs/ui/theme).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
