# UI Element: Buttons

CSS classes for styling native HTML button elements with multiple styles, shapes, and sizes.

## Text Buttons

Text buttons come in two main styles: Default (Secondary) and Primary.

- **Primary** buttons look heavy to direct attention to the primary action. Use only one primary button per page/modal.
- **Destructive** variations available for severe or high-impact actions like deleting content.

### Button Classes

```html
<!-- Primary -->
<button class="flux-btn flux-btn-primary">Primary button</button>
<button class="flux-btn flux-btn-primary" disabled>Disabled primary</button>

<!-- Default/Secondary -->
<button class="flux-btn">Default button</button>
<button class="flux-btn" disabled>Disabled default</button>

<!-- Primary Destructive -->
<button class="flux-btn flux-btn-primary-destructive">Primary destructive</button>
<button class="flux-btn flux-btn-primary-destructive" disabled>Disabled</button>

<!-- Default Destructive -->
<button class="flux-btn flux-btn-destructive">Default destructive</button>
<button class="flux-btn flux-btn-destructive" disabled>Disabled</button>
```

## Icon Buttons

Icon-only buttons with two shapes: round and square.

- **Round** - Use for standalone icon buttons
- **Square** - Use for buttons that may be flush with each other (button groups)

### Tertiary Styles

Tertiary buttons serve as a third style, primarily used on colored backgrounds or as close buttons.

- `.flux-btn-tertiary` - Black icon (default)
- `.flux-btn-tertiary-dark` - Darker variant
- `.flux-btn-tertiary-light` - White icon for dark backgrounds

### Icon Button Examples

```html
<!-- Primary Round -->
<button class="flux-btn flux-btn-round flux-btn-primary">
  <flux-icon icon="close" v2></flux-icon>
</button>

<!-- Primary Square -->
<button class="flux-btn flux-btn-square flux-btn-primary">
  <flux-icon icon="close" v2></flux-icon>
</button>

<!-- Default Round -->
<button class="flux-btn flux-btn-round">
  <flux-icon icon="close" v2></flux-icon>
</button>

<!-- Tertiary -->
<button class="flux-btn flux-btn-round flux-btn-tertiary">
  <flux-icon icon="close" v2></flux-icon>
</button>

<!-- Tertiary Light (for dark backgrounds) -->
<button class="flux-btn flux-btn-round flux-btn-tertiary-light">
  <flux-icon icon="close" v2></flux-icon>
</button>
```

## Button Sizes

Smaller buttons for tighter spaces like headers or toolbars.

### Text Button Sizes

```html
<button class="flux-btn flux-btn-sm">Small Button</button>
<button class="flux-btn flux-btn-xs">Extra Small Button</button>
```

### Icon Button Sizes

```html
<!-- Round -->
<button class="flux-btn flux-btn-round-sm">
  <flux-icon icon="close" v2></flux-icon>
</button>
<button class="flux-btn flux-btn-round-xs">
  <flux-icon icon="close" v2></flux-icon>
</button>

<!-- Square -->
<button class="flux-btn flux-btn-square-sm">
  <flux-icon icon="close" v2></flux-icon>
</button>
<button class="flux-btn flux-btn-square-xs">
  <flux-icon icon="close" v2></flux-icon>
</button>
```

## Button Groups

Group buttons together by wrapping them in `.flux-btn-group`.

```html
<!-- Basic group -->
<div class="flux-btn-group">
  <button class="flux-btn">One</button>
  <button class="flux-btn">Two</button>
  <button class="flux-btn">Three</button>
</div>

<!-- Mixed styles -->
<div class="flux-btn-group">
  <button class="flux-btn flux-btn-primary">Save</button>
  <button class="flux-btn">Cancel</button>
  <button class="flux-btn flux-btn-destructive">Delete</button>
</div>

<!-- Icon button group -->
<div class="flux-btn-group">
  <button class="flux-btn flux-btn-square-sm">
    <flux-icon icon="format_bold" v2></flux-icon>
  </button>
  <button class="flux-btn flux-btn-square-sm">
    <flux-icon icon="format_italic" v2></flux-icon>
  </button>
  <button class="flux-btn flux-btn-square-sm">
    <flux-icon icon="format_underlined" v2></flux-icon>
  </button>
</div>
```

## All Button Classes

### Text Buttons
- `.flux-btn` - Default button
- `.flux-btn-primary` - Primary button
- `.flux-btn-destructive` - Destructive button
- `.flux-btn-primary-destructive` - Primary destructive
- `.flux-btn-sm` - Small size
- `.flux-btn-xs` - Extra small size

### Icon Buttons (Shapes)
- `.flux-btn-round` - Round shape (default size)
- `.flux-btn-square` - Square shape (default size)
- `.flux-btn-round-sm` - Small round
- `.flux-btn-round-xs` - Extra small round
- `.flux-btn-square-sm` - Small square
- `.flux-btn-square-xs` - Extra small square

### Icon Button Styles
- `.flux-btn-tertiary` - Tertiary style
- `.flux-btn-tertiary-dark` - Darker tertiary
- `.flux-btn-tertiary-light` - Light tertiary (for dark backgrounds)

### Groups
- `.flux-btn-group` - Button group container

## Usage Tips

- Only use one primary button per page or modal
- Use destructive styles for actions that cannot be easily undone
- Icon buttons should have accessible aria-labels
- Disabled buttons cannot be interacted with
- Mix and match styles within button groups as needed
- Use tertiary buttons on colored backgrounds to maintain contrast
