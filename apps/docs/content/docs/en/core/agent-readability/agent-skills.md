---
title: Agent Skills
description: Publish discoverable SKILL.md packages and their supporting files.
---

# Agent Skills

Point Effectpress at a directory whose direct child folders each contain a
`SKILL.md` file.

```ts title="effectpress.config.ts"
export default defineConfig({
  ai: { skills: './skills' },
})
```

```text
skills/
  deploy-effectpress/
    SKILL.md
    references/
      vercel.md
```

A skill containing only `SKILL.md` is published verbatim. A skill with
`references/`, `scripts/`, or other supporting files becomes a deterministic
`.tar.gz` archive with executable bits preserved.

Effectpress emits `/.well-known/agent-skills/index.json` using the Agent Skills
Discovery v0.2.0 shape, artifact URLs, and SHA-256 digests. Skill frontmatter
must provide a lowercase, hyphenated `name` and a `description`.
