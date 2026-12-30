---
title: API playground
description: Send generated OpenAPI examples and inspect responses inline.
---

# API playground

`@effectpress/openapi` emits this component automatically. It is also available to
hand-authored pages:

```mdx
<ApiPlayground
  id="health"
  method="GET"
  url="https://api.example.com/health"
  body=""
/>
```

The request URL and JSON body are editable before sending. The production
runtime executes the request through Effect, displays loading, error, status,
and response states, limits rendered response bodies, and respects browser
CORS. Avoid placing private credentials in MDX or browser-visible headers.

## AsyncAPI payloads

`AsyncApiPlayground` presents the generated channel, action, and example payload
with a copy action. Protocol-specific publishing remains application-owned so a
documentation page never opens an unauthenticated broker connection by default.

## Properties

### ApiPlayground

| Property | Type     | Default       | Description                            |
| -------- | -------- | ------------- | -------------------------------------- |
| `id`     | `string` | `api-<index>` | Identifies the playground on the page. |
| `method` | `string` | `GET`         | HTTP method.                           |
| `url`    | `string` | —             | Request URL.                           |
| `body`   | `string` | —             | Request body, optionally URI-encoded.  |

### AsyncApiPlayground

| Property  | Type     | Default   | Description                              |
| --------- | -------- | --------- | ---------------------------------------- |
| `action`  | `string` | `send`    | Operation shown beside the channel.      |
| `channel` | `string` | `channel` | Channel name.                            |
| `payload` | `string` | —         | Example payload, optionally URI-encoded. |
