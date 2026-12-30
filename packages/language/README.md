# Effectpress Language

Ready-to-use locale and UI translation packs for Effectpress.

## Installation

```bash
pnpm add -D @effectpress/language
```

## Usage

```ts
import { defineConfig } from 'effectpress'

import { spanish } from '@effectpress/language'

export default defineConfig({
  i18n: {
    defaultLocale: 'en',
    locales: [{ locale: 'en', name: 'English' }, spanish()],
  },
})
```

French, German, Japanese, Korean, Portuguese, Arabic, and Chinese packs are also included.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/internationalization/translations).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
