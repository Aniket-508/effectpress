---
title: Web Bot Auth
description: Publish public HTTP message-signature keys for your agents.
---

# Web Bot Auth

Publish the public JWKs used by agents operated by your organization.

```ts title="effectpress.config.ts"
export default defineConfig({
  ai: {
    webBotAuth: {
      keys: [{ kty: 'OKP', crv: 'Ed25519', x: 'base64url-public-key' }],
    },
  },
})
```

The build emits `/.well-known/http-message-signatures-directory` with the
registered media type. Configuration validation rejects private JWK fields
such as `d`, `p`, `q`, and symmetric key material. Only publish keys intended
for public verification.
