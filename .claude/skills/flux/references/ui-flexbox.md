# UI Element: Flexbox

CSS utility classes for flexbox layouts with row and column orientations.

## Use Case

Use flexboxes (vs. grids) when:
- You want to align or space content within a single row or column
- You want content containers to scale based on their contents, not a grid
- You need simple 1-dimensional layouts

## Flexbox Rows

Align items in a row with `.flux-flex` or `.flux-flex-row`.

### Basic Row

```html
<div class="flux-flex">
  <div>Fixed width content</div>
  <div>More fixed width content</div>
</div>
```

### Row with Flex Items

Content children with `.flux-flex-item-*` will expand to fill remaining space. Higher numbers fill bigger space based on ratio.

```html
<div class="flux-flex">
  <div>Fixed width</div>
  <div class="flux-flex-item-1">Grows 1x</div>
  <div class="flux-flex-item-2">Grows 2x (twice as big as item-1)</div>
  <div>Fixed width</div>
</div>
```

## Flexbox Columns

Align items in a column with `.flux-flex-col`.

```html
<div class="flux-flex-col" style="height: 300px">
  <div>Fixed height content</div>
  <div class="flux-flex-item-1">Grows to fill space</div>
  <div>Fixed height content</div>
</div>
```

### Column with Flex Ratios

```html
<div class="flux-flex-col" style="height: 400px">
  <div>Fixed</div>
  <div class="flux-flex-item-1">Grows 1x</div>
  <div class="flux-flex-item-2">Grows 2x</div>
  <div>Fixed</div>
</div>
```

## Nested Flexboxes

Create intricate layouts by nesting flexboxes.

```html
<div class="flux-flex-col" style="height: 400px">
  <div class="flux-flex-item-1">Header area</div>

  <div class="flux-flex-row flux-flex-item-2">
    <div class="flux-flex-item-1">Sidebar</div>

    <div class="flux-flex-col flux-flex-item-2">
      <div class="flux-flex-item-1">Main content</div>
      <div class="flux-flex-item-1">Secondary content</div>
    </div>
  </div>

  <div>Footer</div>
</div>
```

## Alignment Utilities

Combine with alignment classes for precise control.

```html
<!-- Vertically center items -->
<div class="flux-flex flux-align-i-center">
  <flux-icon icon="star" v2></flux-icon>
  <h3>Title aligned with icon</h3>
</div>
```

## Common Patterns

### Header with Actions

```html
<div class="flux-flex flux-align-i-center">
  <h2 class="flux-flex-item-1">Page Title</h2>
  <button class="flux-btn flux-btn-primary">Action</button>
</div>
```

### Sidebar Layout

```html
<div class="flux-flex" style="height: 100vh">
  <aside style="width: 250px">Sidebar</aside>
  <main class="flux-flex-item-1">Main Content</main>
</div>
```

### Card with Footer

```html
<div class="flux-flex-col" style="height: 300px">
  <div class="flux-flex-item-1">
    <h3>Card Title</h3>
    <p>Card content that grows</p>
  </div>
  <div>
    <button class="flux-btn">Action</button>
  </div>
</div>
```

### Split Content

```html
<div class="flux-flex">
  <div class="flux-flex-item-1">Left content</div>
  <div class="flux-flex-item-1">Right content</div>
</div>
```

## All Flexbox Classes

### Containers
- `.flux-flex` or `.flux-flex-row` - Row layout
- `.flux-flex-col` - Column layout

### Flex Items
- `.flux-flex-item-1` - Grows 1x
- `.flux-flex-item-2` - Grows 2x
- `.flux-flex-item-3` - Grows 3x
- ...up to `.flux-flex-item-12` - Grows 12x

### Alignment
- `.flux-align-i-center` - Align items center
- `.flux-align-c-center` - Align content center
- `.flux-align-s-center` - Align self center

## Comparison with Grid

| Feature | Flexbox | Grid |
|---------|---------|------|
| Direction | 1D (row or column) | 2D (rows and columns) |
| Use when | Aligning items in a line | Creating page layouts |
| Responsive | Manual control | Built-in breakpoints |
| Gutters | Manual spacing | Automatic gutters |
| Content-based sizing | Yes | Fixed columns |

## Usage Tips

- Use without classes on children for auto-sizing based on content
- Apply `.flux-flex-item-*` classes for proportional sizing
- Higher flex-item numbers mean proportionally larger elements
- Nest flexboxes for complex layouts
- Combine with spacing utilities for gaps between items
- Use `.flux-align-i-center` for vertical alignment
