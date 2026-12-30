# Effectpress AI

Effect-native, provider-neutral AI client and server helpers for Effectpress.

## Installation

```bash
pnpm add @effectpress/ai effect
```

## Usage

Create a server-side handler without exposing provider credentials:

```ts
import { createAiHandler, openAiCompatible } from '@effectpress/ai'

export default createAiHandler({
  provider: openAiCompatible({
    apiKey: process.env.AI_API_KEY!,
    model: 'your-model',
  }),
})
```

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/integrations/ai).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
