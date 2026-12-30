---
title: Content signals
description: Declare how search engines and AI systems may use documentation content.
---

# Content signals

`seo.contentSignals` controls the `Content-Signal` line in `robots.txt` and the
matching `contentUsage` object in `agent-readability.json`.

```ts title="effectpress.config.ts"
export default defineConfig({
  seo: {
    contentSignals: {
      search: true,
      aiInput: true,
      aiTrain: false,
    },
  },
})
```

| Field     | Token      | Purpose                              |
| --------- | ---------- | ------------------------------------ |
| `search`  | `search`   | Traditional and AI search indexing   |
| `aiInput` | `ai-input` | Grounding and inference-time context |
| `aiTrain` | `ai-train` | Model training                       |

All three default to `true`. Set `contentSignals: false` to omit both policy
surfaces, or override individual fields. `seo.robots.enabled` can disable
`robots.txt` generation without changing HTML robots metadata.
