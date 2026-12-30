---
title: Feedback
description: Collect page-level opinions and comments through your own endpoint or a GitHub Discussions workflow.
tags:
  - integrations
  - analytics
---

# Feedback

Effectpress includes a page-level feedback block at the end of every document. Its
flow follows the Fumadocs documentation site: choosing **Good** or **Bad**
expands a required comment field, a successful submission is remembered for
that page, and the reader can submit again. Add an endpoint when your
application needs to store or forward the response.

## Configure an endpoint

```ts title="effectpress.config.ts"
import { defineConfig } from 'effectpress'

export default defineConfig({
  feedback: {
    endpoint: '/api/docs-feedback',
    prompt: 'Did this page answer your question?',
  },
})
```

The prompt is optional. Localized default labels are used for the opinion
buttons, comment field, submission actions, success message, and failure
message.

## Request contract

Submitting the expanded form sends a JSON request:

```http
POST /api/docs-feedback
Content-Type: application/json

{
  "url": "https://docs.example.com/en/docs/search",
  "opinion": "good",
  "message": "The setup example was easy to follow.",
  "rating": "positive"
}
```

`opinion` is `good` or `bad`. The `rating` compatibility field carries the same
choice as `positive` or `negative`. Any non-2xx response moves the UI to its
error state.

An endpoint may return the URL of the stored feedback:

```json
{
  "githubUrl": "https://github.com/acme/docs/discussions/42#discussioncomment-1"
}
```

When `githubUrl` is present, the success state includes **View on GitHub**.
Effectpress stores the successful response in local storage under the current page
path, matching Fumadocs' one-submission-per-page behavior. **Submit again**
clears that entry and reopens the controls.

## Endpoint responsibilities

- Validate the route and rating instead of trusting browser input.
- Require a non-empty message on the server as well as in the browser.
- Apply rate limiting when the endpoint is public.
- Avoid placing provider credentials in the generated browser bundle.
- Return a successful status only after the event has been accepted.

## Provider integrations

The endpoint can forward the event to PostHog, an internal analytics service, a
database, or an issue workflow. Effectpress deliberately does not require a
provider SDK.

The Fumadocs site uses a GitHub App server action and a **Docs Feedback**
GitHub Discussions category. It creates one discussion titled
`Feedback for <page path>` and appends later responses as comments. Returning
the new discussion or comment URL enables Effectpress' **View on GitHub** action.
Keep the GitHub App ID and private key on the server.

The reference flow is split across the
[documentation page](https://github.com/fuma-nama/fumadocs/blob/dev/apps/docs/app/docs/%5B%5B...slug%5D%5D/page.tsx),
[feedback client](https://github.com/fuma-nama/fumadocs/blob/dev/apps/docs/components/feedback/client.tsx),
and [GitHub server action](https://github.com/fuma-nama/fumadocs/blob/dev/apps/docs/lib/github.ts).

When `feedback` is omitted, the block still records the response locally but
does not send a network request.

Set `feedback: false` to remove the block from every page.

## Page placement

The document ending is rendered in this order:

1. Page feedback
2. Last-updated date
3. Previous and next page navigation
4. Site footer

The built-in control covers page-level feedback. Fumadocs also supports
selection-based block feedback; that separate interaction is not currently
part of the Effectpress runtime.
