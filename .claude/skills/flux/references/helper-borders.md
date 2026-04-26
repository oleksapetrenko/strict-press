# Helper Class: Borders

Utility classes for adding borders to elements.

## Notation

Border classes follow the format `.flux-border-{side}`.

### Sides
- (blank) - all 4 sides
- `t` - top
- `b` - bottom
- `l` - left
- `r` - right

## Basic Examples

```html
<!-- Border on all sides -->
<div class="flux-border flux-pad-md">
  Content with border
</div>

<!-- Border only on bottom -->
<div class="flux-border-b flux-pad-md">
  Content with bottom border
</div>

<!-- Border on top -->
<div class="flux-border-t flux-pad-md">
  Content with top border
</div>

<!-- Border on left -->
<div class="flux-border-l flux-pad-md">
  Content with left border
</div>

<!-- Border on right -->
<div class="flux-border-r flux-pad-md">
  Content with right border
</div>
```

## Border Styles

Borders use the default Flux border style:
- Color: Typically a light gray matching the design system
- Width: 1px
- Style: Solid

## Common Use Cases

### Card with Border
```html
<div class="flux-border flux-pad-lg">
  <h3>Card Title</h3>
  <p>Card content with border on all sides.</p>
</div>
```

### Section Dividers
```html
<section class="flux-pad-v-md">
  <h2>Section 1</h2>
  <p>Content</p>
</section>

<section class="flux-border-t flux-pad-v-md">
  <h2>Section 2</h2>
  <p>Content with top border divider</p>
</section>

<section class="flux-border-t flux-pad-v-md">
  <h2>Section 3</h2>
  <p>Content with top border divider</p>
</section>
```

### Table Header Separator
```html
<table>
  <thead class="flux-border-b">
    <tr>
      <th>Name</th>
      <th>Email</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>John Doe</td>
      <td>john@example.com</td>
    </tr>
  </tbody>
</table>
```

### List with Borders
```html
<ul class="flux-marg-none flux-pad-none">
  <li class="flux-border-b flux-pad-v-sm">Item 1</li>
  <li class="flux-border-b flux-pad-v-sm">Item 2</li>
  <li class="flux-border-b flux-pad-v-sm">Item 3</li>
  <li class="flux-pad-v-sm">Item 4</li>
</ul>
```

### Sidebar with Border
```html
<div class="flux-flex">
  <aside class="flux-border-r flux-pad-md">
    Sidebar content
  </aside>
  <main class="flux-flex-item-1 flux-pad-md">
    Main content
  </main>
</div>
```

### Panel with Border
```html
<div class="flux-border flux-pad-md">
  <h4 class="flux-marg-b-sm">Panel Title</h4>
  <p>Panel content goes here.</p>
</div>
```

## Combining with Other Classes

### Border with Spacing
```html
<div class="flux-border flux-pad-lg flux-marg-v-md">
  Content with border, padding, and margin
</div>
```

### Border with Elevation
```html
<div class="flux-border flux-elevation-2 flux-pad-md">
  Content with border and shadow
</div>
```

### Multiple Borders
```html
<div class="flux-border-t flux-border-b flux-pad-v-md">
  Content with top and bottom borders
</div>
```

## All Border Classes

- `.flux-border` - border on all sides
- `.flux-border-t` - border on top
- `.flux-border-b` - border on bottom
- `.flux-border-l` - border on left
- `.flux-border-r` - border on right

## Tips

- Use borders sparingly to avoid cluttered interfaces
- Combine with padding for proper spacing
- Use `.flux-border-b` for dividers between sections
- Border color matches the design system automatically
- For custom border colors, use inline styles or custom CSS
