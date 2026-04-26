# UI Element: Grid

CSS classes for a 12-column responsive grid layout system.

## Use Case

Use grids (vs. flexboxes) when:
- Content may flow across more than one row
- You want content to be responsive
- You want gutter spacing between rows and/or columns

## Basic Grid

The Flux grid is a 12-column system. Create grids with `.flux-grid` container and `.flux-grid-item-*` children.

The number (1-12) represents columns spanned.

Note: Uses CSS Grid. Flexbox fallback for IE.

```html
<div class="flux-grid">
  <div class="flux-grid-item-4">1/3 width (4 columns)</div>
  <div class="flux-grid-item-4">1/3 width (4 columns)</div>
  <div class="flux-grid-item-4">1/3 width (4 columns)</div>

  <div class="flux-grid-item-6">1/2 width (6 columns)</div>
  <div class="flux-grid-item-6">1/2 width (6 columns)</div>

  <div class="flux-grid-item-12">Full width (12 columns)</div>
</div>
```

## Grid Overflow

Items too large for the current row automatically wrap to the next row.

```html
<div class="flux-grid">
  <div class="flux-grid-item-4">4 columns</div>
  <div class="flux-grid-item-4">4 columns</div>
  <div class="flux-grid-item-6">6 columns (wraps to next row)</div>
</div>
```

## Responsive Grids

Grid items can specify breakpoints to occupy different portions at different screen sizes.

### Breakpoints
- `xs` - Extra small (mobile)
- `sm` - Small
- `md` - Medium (tablet)
- `lg` - Large (desktop)
- `xl` - Extra large

```html
<div class="flux-grid">
  <!-- Full width on mobile, half on tablet, quarter on desktop -->
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-3">
    Responsive item
  </div>
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-3">
    Responsive item
  </div>
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-3">
    Responsive item
  </div>
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-3">
    Responsive item
  </div>
</div>
```

## Nested Grids

Grids can be nested for intricate layouts.

```html
<div class="flux-grid">
  <div class="flux-grid-item-6">
    <!-- Nested grid -->
    <div class="flux-grid">
      <div class="flux-grid-item-6">Nested 1</div>
      <div class="flux-grid-item-6">Nested 2</div>
      <div class="flux-grid-item-12">Nested 3</div>
    </div>
  </div>
  <div class="flux-grid-item-6">Regular item</div>
</div>
```

## Gutters

Default grids have gutters equal to body text line-height.

### No Gutters

```html
<!-- No gutters (rows or columns) -->
<div class="flux-grid-flush">
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
</div>
```

### No Row Gutters

```html
<div class="flux-grid-r-flush">
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
</div>
```

### No Column Gutters

```html
<div class="flux-grid-c-flush">
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
  <div class="flux-grid-item-6">Item</div>
</div>
```

Note: Flush classes not supported in IE. Use SCSS mixins `@include flux-grid` and `@include flux-grid-item` for custom grids.

## Common Patterns

### Form Layout

```html
<div class="flux-form flux-typeset flux-grid">
  <div class="flux-grid-item-6">
    <label>
      First Name
      <input placeholder="First name" />
    </label>
  </div>
  <div class="flux-grid-item-6">
    <label>
      Last Name
      <input placeholder="Last name" />
    </label>
  </div>
  <div class="flux-grid-item-12">
    <label>
      Email
      <input type="email" placeholder="Email address" />
    </label>
  </div>
</div>
```

### Card Grid

```html
<div class="flux-grid">
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-4">
    <flux-card>Card 1</flux-card>
  </div>
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-4">
    <flux-card>Card 2</flux-card>
  </div>
  <div class="flux-grid-item-xs-12 flux-grid-item-md-6 flux-grid-item-lg-4">
    <flux-card>Card 3</flux-card>
  </div>
</div>
```

### Sidebar Layout

```html
<div class="flux-grid">
  <aside class="flux-grid-item-xs-12 flux-grid-item-lg-3">
    Sidebar
  </aside>
  <main class="flux-grid-item-xs-12 flux-grid-item-lg-9">
    Main Content
  </main>
</div>
```

## All Grid Classes

### Containers
- `.flux-grid` - Default with gutters
- `.flux-grid-flush` - No gutters
- `.flux-grid-r-flush` - No row gutters
- `.flux-grid-c-flush` - No column gutters

### Grid Items (1-12 columns)
- `.flux-grid-item-{1-12}` - All breakpoints
- `.flux-grid-item-xs-{1-12}` - Extra small and up
- `.flux-grid-item-sm-{1-12}` - Small and up
- `.flux-grid-item-md-{1-12}` - Medium and up
- `.flux-grid-item-lg-{1-12}` - Large and up
- `.flux-grid-item-xl-{1-12}` - Extra large only

## Usage Tips

- 12-column system allows flexible layouts
- Always start with mobile-first classes (xs)
- Breakpoints are min-width (cascade upward)
- Combine multiple breakpoint classes on same element
- Nest grids for complex layouts
- Use flush variants to remove spacing where needed
- Great for forms, card layouts, and page structures
- Gutters use consistent spacing from design system
