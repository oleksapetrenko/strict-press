# Helper Class: Spacing

Utility classes for quickly adding consistent margins and padding to layouts.

## Notation

Spacing classes follow the format `.flux-{property}-{sides}-{size}`.

### Property
- `marg` - for margin
- `pad` - for padding

### Sides
- `t` - top
- `b` - bottom
- `l` - left
- `r` - right
- `h` - horizontal (left and right)
- `v` - vertical (top and bottom)
- (blank) - all 4 sides

### Size
- `none` - eliminates spacing (sets to 0)
- `xs` - `var(--flux-spacing-xs)` (typically 0.4rem/4px)
- `sm` - `var(--flux-spacing-sm)` (typically 0.8rem/8px)
- `md` - `var(--flux-spacing-md)` (typically 1.6rem/16px)
- `lg` - `var(--flux-spacing-lg)` (typically 2.4rem/24px)
- `xl` - `var(--flux-spacing-xl)` (typically 3.2rem/32px)
- `xxl` - `var(--flux-spacing-xxl)` (typically 4.8rem/48px)
- `auto` - sets margin to auto (margin only)

## Basic Examples

```html
<!-- Margin top small, padding medium -->
<div class="flux-marg-t-sm flux-pad-md">Content</div>

<!-- Margin vertical small, margin horizontal xl, padding bottom medium -->
<div class="flux-marg-v-sm flux-marg-h-xl flux-pad-b-md">Content</div>

<!-- Padding on all sides large -->
<div class="flux-pad-lg">Content</div>

<!-- No margin -->
<div class="flux-marg-none">Content</div>
```

## Margin Auto

Use `flux-marg-h-auto` to center an item horizontally within its container.

```html
<div style="width: 200px" class="flux-marg-h-auto">
  Centered content
</div>
```

## Negative Margins

Create negative margins by adding `-inv` to the end of the class.

```html
<!-- Negative horizontal margin medium, vertical margin small -->
<div class="flux-marg-h-md-inv flux-marg-v-sm">Content</div>

<!-- Negative margin top large -->
<div class="flux-marg-t-lg-inv">Content</div>
```

## Common Use Cases

### Card Spacing
```html
<div class="flux-card flux-pad-lg">
  <h3 class="flux-marg-b-md">Card Title</h3>
  <p class="flux-marg-b-sm">Card content with consistent spacing.</p>
  <button class="flux-btn">Action</button>
</div>
```

### Section Spacing
```html
<section class="flux-pad-v-xl flux-pad-h-lg">
  <h2 class="flux-marg-b-lg">Section Title</h2>
  <p>Section content</p>
</section>
```

### List Spacing
```html
<ul class="flux-marg-none flux-pad-l-md">
  <li class="flux-marg-b-sm">Item 1</li>
  <li class="flux-marg-b-sm">Item 2</li>
  <li>Item 3</li>
</ul>
```

### Button Group Spacing
```html
<div class="flux-marg-t-md">
  <button class="flux-btn flux-marg-r-sm">Cancel</button>
  <button class="flux-btn flux-btn-primary">Save</button>
</div>
```

### Responsive Spacing
```html
<!-- Different spacing for different sections -->
<header class="flux-pad-v-md flux-pad-h-lg">Header</header>
<main class="flux-pad-v-xl flux-pad-h-lg">Main content</main>
<footer class="flux-pad-v-sm flux-pad-h-lg">Footer</footer>
```

## All Spacing Classes

### Margin Classes
- `.flux-marg-{size}` - all sides
- `.flux-marg-t-{size}` - top
- `.flux-marg-b-{size}` - bottom
- `.flux-marg-l-{size}` - left
- `.flux-marg-r-{size}` - right
- `.flux-marg-h-{size}` - horizontal
- `.flux-marg-v-{size}` - vertical
- `.flux-marg-h-auto` - horizontal auto
- `.flux-marg-{direction}-{size}-inv` - negative margin

### Padding Classes
- `.flux-pad-{size}` - all sides
- `.flux-pad-t-{size}` - top
- `.flux-pad-b-{size}` - bottom
- `.flux-pad-l-{size}` - left
- `.flux-pad-r-{size}` - right
- `.flux-pad-h-{size}` - horizontal
- `.flux-pad-v-{size}` - vertical

## Tips

- Use consistent spacing throughout your application
- Prefer using spacing variables over hard-coded pixel values
- Use negative margins sparingly, primarily for overlapping effects
- Combine with flexbox and grid for powerful layouts
- Use `flux-marg-h-auto` for centering fixed-width elements
