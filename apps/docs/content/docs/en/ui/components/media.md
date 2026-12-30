---
title: Media
description: Embed accessible video, audio, and sandboxed external media.
---

# Media

```mdx
<Video src="/demo.mp4" poster="/demo-poster.webp" title="Product demo" />
<Audio src="/release-notes.mp3" />
<Embed
  src="https://www.youtube-nocookie.com/embed/example"
  title="Walkthrough"
/>
```

Video and audio use native controls and metadata preloading. External embeds must
use HTTPS and are lazy-loaded inside a restricted sandbox. Authors can narrow or
extend the sandbox explicitly when an integration requires it.

## Properties

### Video

| Property  | Type     | Default    | Description                  |
| --------- | -------- | ---------- | ---------------------------- |
| `src`     | `string` | —          | Required. Video URL.         |
| `poster`  | `string` | —          | Image shown before playback. |
| `title`   | `string` | —          | Title of the video element.  |
| `preload` | `string` | `metadata` | Native `preload` behavior.   |

### Audio

| Property  | Type     | Default    | Description                |
| --------- | -------- | ---------- | -------------------------- |
| `src`     | `string` | —          | Required. Audio URL.       |
| `preload` | `string` | `metadata` | Native `preload` behavior. |

### Embed

| Property  | Type     | Default                                              | Description                   |
| --------- | -------- | ---------------------------------------------------- | ----------------------------- |
| `src`     | `string` | —                                                    | Required. HTTPS URL to embed. |
| `title`   | `string` | `Embedded media`                                     | Accessible frame title.       |
| `sandbox` | `string` | `allow-scripts allow-same-origin allow-presentation` | Native `sandbox` tokens.      |
