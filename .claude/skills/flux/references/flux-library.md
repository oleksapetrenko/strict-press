# Flux Component Library

Shared web components library for Outcomes user interfaces, providing consistent, accessible UI elements for web applications.

## Introduction

Flux is a comprehensive component library built with Web Components (Lit), providing framework-agnostic UI elements that work seamlessly with React, Vue, Angular, and vanilla JavaScript. The library includes:

- 23+ custom web components (flux-*)
- Complete form element styling system
- UI elements (buttons, tables, typography)
- Helper classes for layout and styling
- Consistent theming and design system

## Installation

### Method 1: NPM Package

```bash
npm install @flux/components
```

Then import in your application:

```javascript
import '@flux/components'
```

### Method 2: CDN / Script Tags

For direct HTML usage without a build system, add these tags to your `<head>`:

#### Production Version (Recommended)

```html
<link rel="stylesheet" href="https://secure.outcomesmtm.com/gateway/static/flux/flux-styles.css">
<script src="https://secure.outcomesmtm.com/gateway/static/flux/flux-web-components.umd.js"></script>
```

#### Development Version (Latest Features, Requires connect-gateway)

```html
<link rel="stylesheet" href="/gateway/static/flux/flux-styles.css">
<script src="/gateway/static/flux/flux-web-components.umd.js"></script>
```

## Getting Started

### Basic Usage (Vanilla JS/HTML)

Once loaded (via NPM or CDN), use components directly in HTML:

```html
<flux-badge type="success">Active</flux-badge>
<button class="flux-btn flux-btn-primary">Click Me</button>
```

### Styling Elements

Flux provides utility classes for native HTML elements:

```html
<div class="flux-form flux-typeset">
  <label>
    Input Label
    <input class="flux-input" placeholder="Enter text" />
  </label>
</div>
```

## React Usage

Flux components work seamlessly with React using the `@lit/react` wrapper library:

### Setup

```bash
npm install @lit/react
```

### Creating React Wrappers

```typescript
import React from 'react'
import { createComponent } from '@lit/react'
import { FluxBadge } from '@flux/components'

export const Badge = createComponent({
  tagName: 'flux-badge',
  elementClass: FluxBadge,
  react: React,
  events: {
    // Map custom events to React props
  }
})
```

### Using Components in React

```tsx
import { Badge } from './flux-react-wrappers'

function App() {
  return (
    <div>
      <Badge type="success">Success</Badge>
      <Badge type="error">Error</Badge>
    </div>
  )
}
```

## Theming

Flux uses CSS custom properties (variables) for theming. Override these variables to customize the look:

### CSS Variables

```css
:root {
  /* Spacing */
  --flux-spacing-xs: 0.4rem;
  --flux-spacing-sm: 0.8rem;
  --flux-spacing-md: 1.6rem;
  --flux-spacing-lg: 2.4rem;
  --flux-spacing-xl: 3.2rem;
  --flux-spacing-xxl: 4.8rem;

  /* Colors */
  --flux-color-primary: #0066cc;
  --flux-color-error: #d32f2f;
  --flux-color-warning: #f57c00;
  --flux-color-success: #388e3c;
  --flux-color-info: #0288d1;
}
```

### Applying Custom Styles

Use the `.flux-typeset` class on containers to automatically style nested HTML elements:

```html
<div class="flux-typeset">
  <h1>Automatically styled heading</h1>
  <p>Automatically styled paragraph</p>
  <a href="#">Automatically styled link</a>
</div>
```

Use `.flux-element-styles` for comprehensive element styling including tables and lists.

## Component Categories

### Web Components (flux-*)

Custom web components with encapsulated functionality:

- [flux-accordion](./flux-accordion.md) - Expandable accordion panels
- [flux-autocomplete](./flux-autocomplete.md) - Autocomplete input field
- [flux-badge](./flux-badge.md) - Status and label badges
- [flux-bulleted-textarea](./flux-bulleted-textarea.md) - Textarea with bullet points
- [flux-card](./flux-card.md) - Card container component
- [flux-chip](./flux-chip.md) - Chip/tag component
- [flux-color-swatch](./flux-color-swatch.md) - Color picker swatch
- [flux-constrained-date-selector](./flux-constrained-date-selector.md) - Date selector with constraints
- [flux-counter](./flux-counter.md) - Numeric counter component
- [flux-dialog](./flux-dialog.md) - Modal dialog
- [flux-drawer](./flux-drawer.md) - Side drawer panel
- [flux-expanding-text](./flux-expanding-text.md) - Expandable text display
- [flux-form-field](./flux-form-field.md) - Form field wrapper
- [flux-icon](./flux-icon.md) - Icon component
- [flux-loading-indicator](./flux-loading-indicator.md) - Loading spinner
- [flux-notice](./flux-notice.md) - Notice/alert component
- [flux-pagination](./flux-pagination.md) - Pagination controls
- [flux-root-nav](./flux-root-nav.md) - Root navigation component
- [flux-side-nav](./flux-side-nav.md) - Side navigation menu
- [flux-slider](./flux-slider.md) - Range slider
- [flux-tabs](./flux-tabs.md) - Tab navigation
- [flux-toast](./flux-toast.md) - Toast notifications
- [flux-tooltip](./flux-tooltip.md) - Tooltip component
- [flux-user-badge](./flux-user-badge.md) - User avatar badge

### Form Elements

CSS classes for styling native HTML form inputs:

- [Inputs](./form-inputs.md) - Text, textarea, select, date, search inputs
- [Checkboxes](./form-checkboxes.md) - Checkbox styling and variations
- [Radios](./form-radios.md) - Radio button styling
- [Switches](./form-switches.md) - Toggle switch controls

### UI Elements

CSS classes for common UI patterns:

- [Buttons](./ui-buttons.md) - Button styles and variations
- [Typography](./ui-typography.md) - Text and heading styles
- [Tables](./ui-tables.md) - Table styling
- [Flexbox](./ui-flexbox.md) - Flexbox layout utilities
- [Button Toggles](./ui-button-toggles.md) - Toggle button groups
- [Skeleton](./ui-skeleton.md) - Loading skeleton screens
- [Grid](./ui-grid.md) - Grid layout system

### Helper Classes

Utility classes for common styling needs:

- [Spacing](./helper-spacing.md) - Margin and padding utilities
- [Borders](./helper-borders.md) - Border utilities
- [Elevations](./helper-elevations.md) - Shadow/elevation utilities

### ZeroHeight Tests

Design system integration test components:

- [ZeroHeight Button Single](./zeroheight-button-single.md)
- [ZeroHeight Button Playground](./zeroheight-button-playground.md)
- [ZeroHeight Button Compound](./zeroheight-button-compound.md)
- [ZeroHeight Badge Playground](./zeroheight-badge-playground.md)

## Accessibility

All Flux components follow WCAG 2.1 guidelines:

- Semantic HTML elements
- ARIA attributes where needed
- Keyboard navigation support
- Focus management
- Screen reader compatibility

### Form Accessibility

Inputs must meet one of these criteria:
- Be a child of their corresponding label
- Have an `id` with a matching label `for` attribute
- Have an `aria-label` attribute if no visible label

## Browser Support

Flux components work in all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## TypeScript Support

Full TypeScript definitions are included:

```typescript
import type { FluxBadge } from '@flux/components'

const badge: FluxBadge = document.querySelector('flux-badge')
badge.type = 'success'
```

## Resources

- [Storybook Documentation](http://localhost:6006) - Interactive component examples
- [GitHub Repository](https://github.com/outcomesone/flux)
- [NPM Package](https://www.npmjs.com/package/@flux/components)
