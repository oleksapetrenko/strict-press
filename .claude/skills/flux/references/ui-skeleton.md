# UI Element: Loading Skeleton

CSS classes for creating loading placeholder animations.

## Overview

Skeletons provide visual feedback during content loading. They use subtle animations to hint at background processing.

Basic skeletons respect the natural line-height of their element. Circle skeletons are perfect for avatars and icons.

## Basic Skeleton

Apply `.flux-skeleton` to any element. It will respect the element's line-height.

```html
<div class="flux-skeleton"></div>
<div class="flux-skeleton" style="width: 200px;"></div>
<h2 class="flux-skeleton" aria-label="Loading heading"></h2>
<p class="flux-skeleton" aria-label="Loading paragraph"></p>
```

## Circle Skeletons

Fixed-size circular skeletons for avatars, icons, and badges.

### Sizes

| Class | Size |
|-------|------|
| `.flux-skeleton-circle-xs` | 16px |
| `.flux-skeleton-circle-sm` | 24px |
| `.flux-skeleton-circle` or `.flux-skeleton-circle-md` | 40px |
| `.flux-skeleton-circle-lg` | 60px |
| `.flux-skeleton-circle-xl` | 80px |

```html
<div class="flux-skeleton-circle-xs"></div>
<div class="flux-skeleton-circle-sm"></div>
<div class="flux-skeleton-circle"></div>
<div class="flux-skeleton-circle-lg"></div>
<div class="flux-skeleton-circle-xl"></div>
```

### Custom Circle Size

Override width and height for custom dimensions:

```html
<div class="flux-skeleton-circle" style="width: 100px; height: 100px;"></div>
```

## Common Patterns

### Loading Card

```html
<div class="flux-card flux-pad-lg">
  <div class="flux-flex flux-align-i-center flux-marg-b-md">
    <div class="flux-skeleton-circle-sm flux-marg-r-sm"></div>
    <h3 class="flux-skeleton flux-flex-item-1" style="height: 1.8rem;"></h3>
  </div>
  <p class="flux-skeleton flux-marg-b-sm"></p>
  <p class="flux-skeleton" style="width: 60%;"></p>
</div>
```

### Loading List

```html
<div class="flux-typeset">
  <div class="flux-flex flux-align-i-center flux-marg-b-md">
    <div class="flux-skeleton-circle flux-marg-r-md"></div>
    <div class="flux-flex-item-1">
      <div class="flux-skeleton flux-marg-b-sm" style="width: 40%;"></div>
      <div class="flux-skeleton" style="width: 60%;"></div>
    </div>
  </div>
  <div class="flux-flex flux-align-i-center flux-marg-b-md">
    <div class="flux-skeleton-circle flux-marg-r-md"></div>
    <div class="flux-flex-item-1">
      <div class="flux-skeleton flux-marg-b-sm" style="width: 50%;"></div>
      <div class="flux-skeleton" style="width: 70%;"></div>
    </div>
  </div>
</div>
```

### Loading Table

```html
<table class="flux-table">
  <thead>
    <th>Name</th>
    <th>Email</th>
    <th>Status</th>
  </thead>
  <tbody>
    <tr>
      <td><div class="flux-skeleton"></div></td>
      <td><div class="flux-skeleton"></div></td>
      <td><div class="flux-skeleton" style="width: 60px;"></div></td>
    </tr>
    <tr>
      <td><div class="flux-skeleton"></div></td>
      <td><div class="flux-skeleton"></div></td>
      <td><div class="flux-skeleton" style="width: 60px;"></div></td>
    </tr>
  </tbody>
</table>
```

### Loading Profile

```html
<div class="flux-flex flux-align-i-center">
  <div class="flux-skeleton-circle-lg flux-marg-r-lg"></div>
  <div class="flux-flex-item-1">
    <h2 class="flux-skeleton flux-marg-b-sm" style="width: 200px;"></h2>
    <p class="flux-skeleton" style="width: 300px;"></p>
  </div>
</div>
```

### Loading Grid

```html
<div class="flux-grid">
  <div class="flux-grid-item-4">
    <div class="flux-skeleton" style="height: 200px; width: 100%;"></div>
    <div class="flux-skeleton flux-marg-t-sm"></div>
    <div class="flux-skeleton flux-marg-t-sm" style="width: 60%;"></div>
  </div>
  <div class="flux-grid-item-4">
    <div class="flux-skeleton" style="height: 200px; width: 100%;"></div>
    <div class="flux-skeleton flux-marg-t-sm"></div>
    <div class="flux-skeleton flux-marg-t-sm" style="width: 60%;"></div>
  </div>
  <div class="flux-grid-item-4">
    <div class="flux-skeleton" style="height: 200px; width: 100%;"></div>
    <div class="flux-skeleton flux-marg-t-sm"></div>
    <div class="flux-skeleton flux-marg-t-sm" style="width: 60%;"></div>
  </div>
</div>
```

## All Skeleton Classes

### Basic
- `.flux-skeleton` - Respects element line-height

### Circles
- `.flux-skeleton-circle-xs` - 16px
- `.flux-skeleton-circle-sm` - 24px
- `.flux-skeleton-circle` - 40px (default)
- `.flux-skeleton-circle-md` - 40px (alias for default)
- `.flux-skeleton-circle-lg` - 60px
- `.flux-skeleton-circle-xl` - 80px

## Usage Tips

- Use skeletons for perceived performance improvement
- Match skeleton layout to actual content structure
- Vary widths to make skeletons look more natural
- Combine with spacing utilities for proper gaps
- Use aria-label for accessibility
- Replace skeletons with real content once loaded
- Avoid too many skeleton elements (can be overwhelming)
