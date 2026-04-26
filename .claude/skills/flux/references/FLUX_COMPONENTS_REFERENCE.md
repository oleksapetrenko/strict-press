# Flux Web Components Reference

Complete reference for all 24 custom web components in the Flux library. Each component is built with Lit and works across all frameworks.

## Quick Index

1. [flux-accordion](#flux-accordion) - Collapsible content panels
2. [flux-autocomplete](#flux-autocomplete) - Dropdown with filtering
3. [flux-badge](#flux-badge) - Status labels
4. [flux-bulleted-textarea](#flux-bulleted-textarea) - Textarea with bullets
5. [flux-card](#flux-card) - Container with header/footer
6. [flux-chip](#flux-chip) - Dismissable tags
7. [flux-color-swatch](#flux-color-swatch) - Color palette display
8. [flux-constrained-date-selector](#flux-constrained-date-selector) - Date range picker
9. [flux-counter](#flux-counter) - Numeric badges
10. [flux-dialog](#flux-dialog) - Modal dialogs
11. [flux-drawer](#flux-drawer) - Side panels
12. [flux-expanding-text](#flux-expanding-text) - Show more/less text
13. [flux-form-field](#flux-form-field) - Form field wrapper
14. [flux-icon](#flux-icon) - Icon display
15. [flux-loading-indicator](#flux-loading-indicator) - Loading spinners
16. [flux-notice](#flux-notice) - Alert banners
17. [flux-pagination](#flux-pagination) - Page controls
18. [flux-root-nav](#flux-root-nav) - Root navigation bar
19. [flux-side-nav](#flux-side-nav) - Collapsible sidebar
20. [flux-slider](#flux-slider) - Range slider
21. [flux-tabs](#flux-tabs) - Tabbed content
22. [flux-toast](#flux-toast) - Notifications
23. [flux-tooltip](#flux-tooltip) - Hover tooltips
24. [flux-user-badge](#flux-user-badge) - User avatars

---

## flux-accordion

Expandable/collapsible content panels.

**Key Props:**
- `id` - Unique identifier
- `group` - Group name for mutual exclusivity

**Sub-components:**
- `flux-accordion-toggle` - Trigger button
  - `accordion` - Target accordion ID
  - `display` - "header", "text", or "icon"
  - `openText` / `closeText` - Custom toggle labels

**Usage:**
```html
<flux-accordion-toggle accordion="acc1">Toggle</flux-accordion-toggle>
<flux-accordion id="acc1">Content</flux-accordion>
```

---

## flux-autocomplete

Dropdown selection with filtering.

**Events:**
- `@change` - Fires when item selected (detail: value)

**Sub-components:**
- `flux-autocomplete-item` - Selectable item with `value` prop
- `flux-autocomplete-footer` - Sticky footer
- `flux-chip-autocomplete` - Multi-select variant
  - `@add` - Item added
  - `@remove` - Item removed (detail: {value, index})

**Usage:**
```html
<flux-autocomplete @change=${handleChange}>
  <input placeholder="Search..." />
  <flux-autocomplete-item value="1">Option 1</flux-autocomplete-item>
</flux-autocomplete>
```

---

## flux-badge

Status and label indicators.

**Props:**
- `type` - "neutral", "error", "warning", "info", "success", "violet", "pink", "teal"
- `strength` - "strong" (default), "weak"
- `shape` - "pill" (default), "square"
- `interactive` - Boolean for hover states

**Usage:**
```html
<flux-badge type="error">Error</flux-badge>
<flux-badge strength="weak" type="success">Success</flux-badge>
```

---

## flux-bulleted-textarea

Textarea that formats lines as bullets.

**Props:**
- `limit` - Character limit
- `label-text` - Label
- `form-value` - Initial value (\n delimited)

**Events:**
- `@change` - Returns string (\n delimited)

**Usage:**
```html
<flux-bulleted-textarea 
  limit="120" 
  label-text="Notes"
  @change=${handleChange}
></flux-bulleted-textarea>
```

---

## flux-card

Container with optional header and footer.

**Props:**
- `flush` - Remove body padding
- `borderless` - Remove border and shadow
- `flat` - Remove shadow only
- `selectable` - Add selection states
- `selected` - Mark as selected

**Sub-components:**
- `flux-card-header` - `heading`, `description` props
- `flux-card-footer`

**Usage:**
```html
<flux-card>
  <flux-card-header heading="Title">
    <button class="flux-btn">Action</button>
  </flux-card-header>
  Content
  <flux-card-footer>Footer</flux-card-footer>
</flux-card>
```

---

## flux-chip

Dismissable tags/filters.

**Props:**
- `data-value` - Value tracking
- Auto close button included

**Usage:**
```html
<flux-chip data-value="id123">Display Name</flux-chip>
```

---

## flux-color-swatch

Color palette display with accessibility info.

**Props:**
- `name` - CSS variable name
- `showVarNames` - Boolean to show/hide variable names

Shows hex value, contrast ratios, and accessibility grades.

**Usage:**
```html
<flux-color-swatch name="ruby-35"></flux-color-swatch>
<flux-color-swatch name="blue-60"></flux-color-swatch>
```

---

## flux-constrained-date-selector

Date range selector with selectable dates.

**Props:**
- `begin` - Start date (YYYY-MM-DD)
- `end` - End date (YYYY-MM-DD)
- `unavailableTooltip` - Text for disabled dates

**Events:**
- `@constrained-date-selected` - Returns Date object

**Sub-component:**
- `flux-available-date`
  - `date` - Date string (YYYY-MM-DD)
  - `start-selected` - Boolean

**Usage:**
```html
<flux-constrained-date-selector begin="2021-08-05" end="2021-08-12">
  <flux-available-date date="2021-08-07"></flux-available-date>
</flux-constrained-date-selector>
```

---

## flux-counter

Numeric badge indicators.

**Props:**
- `value` - Number to display (default 0)
- `type` - "default", "alert", "error", "warning", "info", "success", "neutral", "neutral-dark"

**Usage:**
```html
<flux-counter value="5" type="error"></flux-counter>
```

---

## flux-dialog

Modal/non-modal dialogs.

**Props:**
- `open` - Boolean for non-modal
- `open-modal` / `openModal` - Boolean for modal
- `heading` - Header text
- `description` - Subheader
- `hide-close-button` - Boolean
- `disable-click-out` - Prevent backdrop close
- `disable-escape` - Prevent ESC close

**Methods:**
- `.show()`, `.showModal()`, `.close()`

**Events:**
- `@close` - Returns `returnValue`

**Usage:**
```html
<flux-dialog heading="Title" description="Subtitle">
  Content
  <form method="dialog" slot="actions">
    <button class="flux-btn" value="cancel">Cancel</button>
    <button class="flux-btn-primary" value="confirm">Confirm</button>
  </form>
</flux-dialog>
```

---

## flux-drawer

Side drawer panel (position: fixed).

**Props:**
- `open` - Boolean
- `side` - "left" or "right"
- `float` - Boolean (overlay vs push)
- `target` - Element/selector for padding target

**Usage:**
```html
<flux-drawer open side="right" float style="max-width: 350px;">
  Drawer content
</flux-drawer>
```

---

## flux-expanding-text

Collapsible text with show more/less.

**Props:**
- `lines` - Lines to show when collapsed
- `open-text` - Custom expand text (default "Show more")
- `close-text` - Custom collapse text (default "Show less")
- `start-open` - Boolean

**Usage:**
```html
<flux-expanding-text lines="3">
  Long text content...
</flux-expanding-text>
```

---

## flux-form-field

Form field wrapper with validation.

**Props:**
- `label` - Label text
- Slot: `label-slot` for custom label HTML

**Sub-component:**
- `flux-form-field-message`
  - `type` - "hint", "error", "warning", "success"

Auto-validates: required, email, capslock

**Usage:**
```html
<flux-form-field label="Email">
  <input required type="email" />
  <flux-form-field-message type="hint">Enter your email</flux-form-field-message>
</flux-form-field>
```

---

## flux-icon

Icon component with two libraries.

**Props:**
- `icon` - Icon name
- `v2` - Boolean (use Google Material vs MDI)
- `size` - "scale", "small" (18px), "large" (24px)
- `spin` - Boolean for rotation
- `iconFamily` - "outlined", "round", "sharp", "two-tone", "filled" (v2 only)

**Color Classes:**
- `.flux-icon-color-warning/error/success/informational/brand/body/weak`

**Usage:**
```html
<flux-icon icon="star" v2></flux-icon>
<flux-icon icon="sync" spin v2></flux-icon>
```

---

## flux-loading-indicator

Animated loading spinner.

**Props:**
- `size` - "small", "medium", "large"

**CSS Variables:**
- `--flux-loader-color`
- `--flux-loader-text-color`

**Usage:**
```html
<flux-loading-indicator size="medium">Loading...</flux-loading-indicator>
```

---

## flux-notice

Alert/notification banners.

**Props:**
- `type` - "info", "success", "warning", "error"
- `heading` - Heading text
- `dismissable` - Boolean for close button

**Usage:**
```html
<flux-notice type="error" heading="Error" dismissable>
  Error message
</flux-notice>
```

---

## flux-pagination

Pagination controls.

**Props:**
- `total-items` - Total count

**Events:**
- `@on-state-change` - Page changed

**Usage:**
```html
<flux-pagination total-items="1000"></flux-pagination>
```

---

## flux-root-nav

Root navigation bar.

**Props:**
- `target` - Element for containment

**Events:**
- `@home-click` - Home logo clicked

**Sub-components:**
- `flux-root-nav-item` - Nav button/link
  - `icon`, `v2`, `notifications`, `href`, `target`, `onClick`
- `flux-root-nav-drawer` - Dropdown menu
- `flux-root-nav-drawer-header` - Menu header
- `flux-root-nav-drawer-link` - Menu link
  - `active`, `disabled`, `notifications`, `isSubNavigation`

**Usage:**
```html
<flux-root-nav>
  <flux-root-nav-drawer>
    <flux-root-nav-item slot="toggle" icon="menu" v2>Menu</flux-root-nav-item>
    <flux-root-nav-drawer-link active>Link 1</flux-root-nav-drawer-link>
  </flux-root-nav-drawer>
</flux-root-nav>
```

---

## flux-side-nav

Collapsible side navigation.

**Props:**
- `id` - Required for localStorage
- `open` - Boolean (auto-managed)
- `target` - For containment

**Sub-components:**
- `flux-side-nav-item` - Nav item
  - `icon`, `v2`, `icon-family`, `notifications`, `title`
- `flux-side-nav-heading` - Section heading

**Usage:**
```html
<flux-side-nav id="main-nav">
  <span slot="header">Logo</span>
  <flux-side-nav-heading>Section</flux-side-nav-heading>
  <flux-side-nav-item icon="dashboard" v2>Dashboard</flux-side-nav-item>
</flux-side-nav>
```

---

## flux-slider

Range input slider with ticks.

**Props:**
- `label` - Label text
- `min`, `max`, `value` - Number values
- `step` - Step increment
- `disabled` - Boolean
- `range` - Boolean for dual handles
- `max-value` - For range right handle

**Usage:**
```html
<!-- Single -->
<flux-slider label="Volume" min="0" max="100" value="50">
  <span value="0">0%</span>
  <span value="100">100%</span>
</flux-slider>

<!-- Range -->
<flux-slider range label="Price" min="0" max="1000" value="100" max-value="500"></flux-slider>
```

---

## flux-tabs

Tabbed content panels.

**Props:**
- `borderless` - Remove border
- `stacked` - Vertical layout

**Sub-component:**
- `flux-tab`
  - `label` - Tab label
  - `label-slot` - Custom label slot
  - `flush` - Remove content padding
  - `start-active` - Start active

**Usage:**
```html
<flux-tabs>
  <flux-tab label="Tab 1">Content 1</flux-tab>
  <flux-tab label="Tab 2" start-active>Content 2</flux-tab>
</flux-tabs>
```

---

## flux-toast

Temporary notifications.

**Props:**
- `open` - Boolean
- `heading` - Heading
- `type` - "success", "loading", "warning", "info", "error"
- `anchor` - "top" or "bottom"
- `sticky` - Boolean (disable auto-dismiss)
- `dismissable` - Boolean for close button

**Methods:**
- `.show()`

**Window API:**
```javascript
window.fluxToast({ content, heading, type, anchor, sticky, dismissable })
```

**Usage:**
```html
<flux-toast heading="Success" type="success" dismissable>
  Operation completed
</flux-toast>
```

---

## flux-tooltip

Hover/focus tooltips.

**Props:**
- `placement` - "auto", "top", "bottom", "left", "right" (+ "-start"/"-end" variants)
- `target-query` - CSS selector for custom target
- `dark` - Boolean

**Usage:**
```html
<button class="flux-btn">Hover me</button>
<flux-tooltip>Tooltip text</flux-tooltip>

<flux-tooltip target-query="#btn" placement="right" dark>
  Dark tooltip
</flux-tooltip>
```

---

## flux-user-badge

User avatar with initials.

**Props:**
- `userName` - Full name (auto-extracts initials)

**CSS Variables:**
- `--user-badge-border-color`
- `--user-badge-initials-color`
- `--user-badge-background-color`

**Usage:**
```html
<flux-user-badge userName="John Doe"></flux-user-badge>
```

---

## General Usage Notes

### Events
- Listen with `@eventname` in Lit or `.addEventListener()` in vanilla JS
- Custom events use `event.detail` for data

### Styling
- Most components expose CSS parts for customization
- Use `::part(part-name)` selector

### Accessibility
- All components follow WCAG 2.1 guidelines
- Proper ARIA attributes included
- Keyboard navigation supported

### React Integration
```typescript
import { createComponent } from '@lit/react'
import { FluxBadge } from '@flux/components'

export const Badge = createComponent({
  tagName: 'flux-badge',
  elementClass: FluxBadge,
  react: React
})
```

