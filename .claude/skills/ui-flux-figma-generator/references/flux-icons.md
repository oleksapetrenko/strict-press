# Flux Icon Rules

## ALWAYS Rules

**ALWAYS** add `v2` attribute to every `<FluxIcon>` — without it the old MDI font is used, which has different icon names and visual appearance

**ALWAYS** verify icon names against Material Icons v2 before using them:
```
WebFetch: https://fonts.google.com/icons?icon.query=[name]
```
Do not guess names from Figma layer names — layer names may be wrong or use a different naming convention.

**ALWAYS** use the correct Material Icons v2 name (snake_case, e.g. `more_vert` not `more_vertical`, `arrow_back` not `back_arrow`)

**ALWAYS** add `aria-label` on the parent `FluxButton` for icon-only buttons

**ALWAYS** add `aria-hidden="true"` on `<FluxIcon>` used purely for decoration

**ALWAYS** use `.flux-icon-color-*` classes for icon colour — never `style={{ color }}`

**ALWAYS** use the `spin` prop on `<FluxIcon>` for loading/spinning animations

## NEVER Rules

**NEVER** use `<FluxIcon>` without the `v2` attribute

**NEVER** use the `iconOnly` prop on `FluxButton` — it suppresses ALL children (including `<FluxIcon>`), making the button visually empty

**NEVER** use `leadingIcon` or `trailingIcon` props on `FluxButton` — they render `<FluxIcon>` without `v2`, producing the wrong icon font

**NEVER** use CSS animation for a spinning icon when `spin` prop exists

## FluxIcon Props

| Prop | Values | Notes |
|---|---|---|
| `icon` | string | Material Icons v2 name — verify before use |
| `v2` | boolean attribute | **ALWAYS required** |
| `size` | `"scale"` \| `"small"` \| `"large"` | `scale` matches surrounding text size |
| `spin` | boolean | Spinning animation for loading states |
| `iconFamily` | `"outlined"` \| `"round"` \| `"sharp"` \| `"two-tone"` \| `"filled"` | v2 only; default is filled |

## Icon Colour Classes

```tsx
<FluxIcon icon="warning" v2 className="flux-icon-color-warning" />
```

| Class | Use case |
|---|---|
| `.flux-icon-color-brand` | Primary brand actions |
| `.flux-icon-color-body` | Default body colour |
| `.flux-icon-color-weak` | Muted / secondary |
| `.flux-icon-color-success` | Success / confirm |
| `.flux-icon-color-warning` | Warning |
| `.flux-icon-color-error` | Error / destructive |
| `.flux-icon-color-informational` | Info / help |

## Icon-Only Button Pattern

```tsx
// ✅ CORRECT
<FluxButton variant="tertiary" shape="square" size="sm" onClick={fn} aria-label="More options">
  <FluxIcon icon="more_vert" v2 size="scale" />
</FluxButton>

// ❌ WRONG — iconOnly suppresses children
<FluxButton shape="square" iconOnly>
  <FluxIcon icon="more_vert" v2 />
</FluxButton>

// ❌ WRONG — leadingIcon renders without v2
<FluxButton leadingIcon="add">Add</FluxButton>

// ✅ CORRECT — icon as children
<FluxButton variant="primary">
  <FluxIcon icon="add" v2 size="scale" /> Add
</FluxButton>
```

## Common Icon Names (verified Material Icons v2)

| Action | Name | Action | Name |
|---|---|---|---|
| Add | `add` | Edit | `edit` |
| Delete | `delete` | Close | `close` |
| Search | `search` | Menu | `menu` |
| Check | `check` | Info | `info` |
| Warning | `warning` | Error | `error` |
| More (vertical) | `more_vert` | More (horizontal) | `more_horiz` |
| Arrow back | `arrow_back` | Arrow forward | `arrow_forward` |
| Expand | `expand_more` | Collapse | `expand_less` |
| Chevron right | `chevron_right` | Chevron left | `chevron_left` |
| Settings | `settings` | Filter | `filter_list` |
| Download | `download` | Upload | `upload` |
| Refresh | `sync` | Calendar | `calendar_today` |
| Person | `person` | Group | `group` |
| Notifications | `notifications` | Star | `star` |
| Visible | `visibility` | Hidden | `visibility_off` |
| Copy | `content_copy` | Sort | `swap_vert` |

Full list: https://fonts.google.com/icons
