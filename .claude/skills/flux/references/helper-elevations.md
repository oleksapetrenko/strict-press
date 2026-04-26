# Helper Class: Elevations

Utility classes for adding box shadows to create depth and elevation effects.

## Notation

Elevation classes follow the format `.flux-elevation-{level}`, where level is 0 through 4.

### Levels
- `0` - No shadow (flat)
- `1` - Subtle shadow (slightly raised)
- `2` - Medium shadow (raised)
- `3` - Strong shadow (floating)
- `4` - Very strong shadow (high floating)

## Basic Examples

```html
<!-- No elevation (flat) -->
<div class="flux-elevation-0 flux-pad-md">
  Flat element
</div>

<!-- Level 1 (subtle) -->
<div class="flux-elevation-1 flux-pad-md">
  Slightly raised element
</div>

<!-- Level 2 (medium) -->
<div class="flux-elevation-2 flux-pad-md">
  Raised element
</div>

<!-- Level 3 (strong) -->
<div class="flux-elevation-3 flux-pad-md">
  Floating element
</div>

<!-- Level 4 (very strong) -->
<div class="flux-elevation-4 flux-pad-md">
  High floating element
</div>
```

## Elevation Hierarchy

Use elevation to establish visual hierarchy and indicate interactive elements:

- **Level 0**: Flat elements, inline content
- **Level 1**: Cards at rest, subtle differentiation
- **Level 2**: Raised cards, panels, hover states
- **Level 3**: Modals, dropdowns, floating elements
- **Level 4**: High-priority modals, tooltips, highest layer content

## Common Use Cases

### Card Elevation
```html
<div class="flux-elevation-1 flux-pad-lg flux-marg-v-md">
  <h3>Card Title</h3>
  <p>Card content with subtle elevation.</p>
  <button class="flux-btn flux-btn-primary">Action</button>
</div>
```

### Hover Effect
```html
<style>
.card-hover {
  transition: box-shadow 0.3s ease;
}
.card-hover:hover {
  box-shadow: var(--flux-elevation-3);
}
</style>

<div class="card-hover flux-elevation-1 flux-pad-lg">
  <h3>Hover Me</h3>
  <p>Elevation increases on hover.</p>
</div>
```

### Modal Dialog
```html
<div class="flux-elevation-4 flux-pad-xl" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);">
  <h2>Modal Title</h2>
  <p>Modal content with maximum elevation.</p>
  <button class="flux-btn flux-btn-primary">Close</button>
</div>
```

### Dropdown Menu
```html
<div class="flux-elevation-3 flux-pad-md" style="position: absolute;">
  <ul class="flux-marg-none flux-pad-none">
    <li class="flux-pad-sm">Menu Item 1</li>
    <li class="flux-pad-sm">Menu Item 2</li>
    <li class="flux-pad-sm">Menu Item 3</li>
  </ul>
</div>
```

### Panel System
```html
<div class="flux-elevation-0 flux-pad-lg">
  <h2>Background Panel</h2>

  <div class="flux-elevation-1 flux-pad-md flux-marg-v-md">
    <h3>Nested Card 1</h3>
    <p>Content with elevation 1</p>
  </div>

  <div class="flux-elevation-1 flux-pad-md flux-marg-v-md">
    <h3>Nested Card 2</h3>
    <p>Content with elevation 1</p>
  </div>
</div>
```

### Floating Action Button
```html
<button class="flux-btn flux-btn-round flux-btn-primary flux-elevation-3" style="position: fixed; bottom: 20px; right: 20px;">
  <flux-icon icon="add"></flux-icon>
</button>
```

## Combining with Other Classes

### Elevated Card with Border
```html
<div class="flux-border flux-elevation-2 flux-pad-lg">
  <h3>Card with Border and Elevation</h3>
  <p>Combining border and shadow effects.</p>
</div>
```

### Elevated Card with Spacing
```html
<div class="flux-elevation-1 flux-pad-lg flux-marg-v-md">
  Card content
</div>
```

## Interactive States

### Button with Elevation
```html
<style>
.btn-elevated {
  transition: all 0.2s ease;
}
.btn-elevated:hover {
  transform: translateY(-2px);
  box-shadow: var(--flux-elevation-3);
}
.btn-elevated:active {
  transform: translateY(0);
  box-shadow: var(--flux-elevation-1);
}
</style>

<button class="flux-btn flux-btn-primary btn-elevated flux-elevation-2">
  Click Me
</button>
```

## All Elevation Classes

- `.flux-elevation-0` - No shadow (flat)
- `.flux-elevation-1` - Subtle shadow
- `.flux-elevation-2` - Medium shadow
- `.flux-elevation-3` - Strong shadow
- `.flux-elevation-4` - Very strong shadow

## Tips

- Use consistent elevation levels throughout your application
- Higher elevations should be used sparingly for important elements
- Combine with transitions for smooth hover effects
- Elevation 3-4 should typically be reserved for overlays and modals
- Don't mix too many elevation levels on the same screen
- Consider accessibility - ensure elevated elements are still accessible
- Use elevation to guide user attention to important interactive elements
