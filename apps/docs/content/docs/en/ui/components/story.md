---
title: Story
description: Present component variants in an accessible persistent playground.
---

# Story

```mdx
<Story id="button" persist="true">
  <StoryVariant title="Default" value="default">
    <DemoButton />
  </StoryVariant>
  <StoryVariant title="Disabled" value="disabled">
    <DemoButton state="disabled" />
  </StoryVariant>
</Story>
```

Variants use the same selected-tab model as normal `Tabs`, including persistent
selection. `StoryControl` can display the active properties next to a preview.
Interactive demos remain registered Foldkit components, so they use typed model,
message, update, and view boundaries.

## Properties

### Story

| Property  | Type      | Default      | Description                                    |
| --------- | --------- | ------------ | ---------------------------------------------- |
| `id`      | `string`  | —            | Names the selection group.                     |
| `groupId` | `string`  | `story-<id>` | Overrides the selection group.                 |
| `persist` | `boolean` | `false`      | Remembers the selected variant between visits. |

### StoryVariant

| Property | Type     | Default | Description                        |
| -------- | -------- | ------- | ---------------------------------- |
| `title`  | `string` | —       | Visible label. Alias: `name`.      |
| `value`  | `string` | `title` | Identifier used for the selection. |

### StoryControl

| Property | Type     | Default    | Description                             |
| -------- | -------- | ---------- | --------------------------------------- |
| `label`  | `string` | `Property` | Displayed property name. Alias: `name`. |
| `value`  | `string` | —          | Displayed property value.               |
