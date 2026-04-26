---
name: flux
description: Comprehensive guide for using the Flux component library - a web components system built with Lit for creating consistent, accessible UIs. Includes 24+ custom components (badges, dialogs, navigation, forms), CSS utility classes (buttons, typography, grid, flexbox), form styling, and helper classes. Supports React, Vue, Angular, and vanilla JS. Use this skill when building UIs, styling forms, creating layouts, or implementing any Flux design system components.
license: MIT
compatibility: Requires modern browsers supporting Web Components. Can be used via NPM package (@flux/components) or CDN script tags. For React integration, requires @lit/react package.
allowed-tools: Read WebFetch
metadata:
  version: "0.0.0-development"
  repository: "https://github.com/outcomesone/flux"
  storybook-url: "http://localhost:6006"
  cdn-production: "https://secure.outcomesmtm.com/gateway/static/flux/"
---

# Flux Component Library Skill

Use this skill to help users implement Flux design system components in their applications.

## When to Use This Skill

- **Invoke this skill when**: you need Flux API reference (components, classes, tokens), installation, React integration, or troubleshooting. Use this skill or local `flux/references/` as the source for Flux implementation.

Other typical uses:
- Building user interfaces with the Flux design system
- Implementing web components (flux-badge, flux-dialog, flux-card, etc.)
- Styling forms with Flux classes
- Creating layouts with Flux grid or flexbox utilities
- Adding navigation components (flux-root-nav, flux-side-nav)
- Implementing interactive elements (tooltips, toasts, drawers, accordions)
- Applying consistent typography and spacing
- Integrating Flux components with React, Vue, or Angular

## Quick Start

### Installation Options

**Option 1: NPM Package**
```bash
npm install @flux/components
```
```javascript
import '@flux/components'
```

**Option 2: CDN (Production)**
```html
<link rel="stylesheet" href="https://secure.outcomesmtm.com/gateway/static/flux/flux-styles.css">
<script src="https://secure.outcomesmtm.com/gateway/static/flux/flux-web-components.umd.js"></script>
```

**Option 3: Local Development (requires connect-gateway)**
```html
<link rel="stylesheet" href="/gateway/static/flux/flux-styles.css">
<script src="/gateway/static/flux/flux-web-components.umd.js"></script>
```

### Basic Usage

Once loaded, use components directly:
```html
<flux-badge type="success">Active</flux-badge>
<button class="flux-btn flux-btn-primary">Save</button>
<flux-icon icon="star" v2></flux-icon>
```

### React Integration

```typescript
import React from 'react'
import { createComponent } from '@lit/react'
import { FluxBadge } from '@flux/components'

const Badge = createComponent({
  tagName: 'flux-badge',
  elementClass: FluxBadge,
  react: React
})

// Use in JSX
<Badge type="success">Active</Badge>
```

## Component Categories

### Web Components (flux-*)
24 custom elements with encapsulated functionality:
- **Navigation**: flux-root-nav, flux-side-nav, flux-tabs, flux-pagination
- **Overlays**: flux-dialog, flux-drawer, flux-toast, flux-tooltip
- **Forms**: flux-form-field, flux-autocomplete, flux-bulleted-textarea, flux-slider
- **Display**: flux-badge, flux-card, flux-chip, flux-counter, flux-icon, flux-user-badge
- **Interactive**: flux-accordion, flux-expanding-text, flux-notice
- **Utilities**: flux-loading-indicator, flux-color-swatch, flux-constrained-date-selector

### CSS Utility Classes
Native HTML element styling:
- **Form Elements**: Inputs, checkboxes, radios, switches
- **UI Elements**: Buttons, typography, tables, button-toggles, skeleton loaders
- **Layout**: Grid system (12-column), flexbox utilities
- **Helpers**: Spacing (margin/padding), borders, elevations (shadows)

## Documentation Structure

All detailed documentation is in the `references/` directory. **This set is the canonical Flux API** (every class and component documented here). Other skills (e.g. flux-spec-generator) can read these references to produce project-specific Flux specs.

### Overview
- **flux-library.md** - Complete introduction, installation, theming, and component index

### Form Elements
- **form-inputs.md** - Text, textarea, select, date, search inputs
- **form-checkboxes.md** - Checkbox styling and variations
- **form-radios.md** - Radio button styling
- **form-switches.md** - Toggle switch controls

### UI Elements
- **ui-buttons.md** - Button styles, sizes, icon buttons, groups
- **ui-typography.md** - Headings, body text, lists, formatting
- **ui-tables.md** - Table styling, clickable/selected rows
- **ui-flexbox.md** - Flexbox layout utilities
- **ui-button-toggles.md** - Radio/checkbox button groups
- **ui-skeleton.md** - Loading placeholder animations
- **ui-grid.md** - 12-column responsive grid system

### Helper Classes
- **helper-spacing.md** - Margin and padding utilities (flux-marg-*, flux-pad-*)
- **helper-borders.md** - Border utilities (flux-border-*)
- **helper-elevations.md** - Shadow/elevation utilities (flux-elevation-*)

### Components Reference
- **FLUX_COMPONENTS_REFERENCE.md** - Quick reference for all 24 flux-* web components with props, events, and usage examples

### Testing Documentation
- **zeroheight-button-single.md** - Button state examples
- **zeroheight-button-playground.md** - Interactive button variations
- **zeroheight-button-compound.md** - Button groups and patterns
- **zeroheight-badge-playground.md** - Interactive badge variations

## Common Patterns

### Form Layout
```html
<div class="flux-form flux-typeset flux-grid">
  <div class="flux-grid-item-6">
    <label>First Name <input placeholder="Enter name" /></label>
  </div>
  <div class="flux-grid-item-6">
    <label>Last Name <input placeholder="Enter name" /></label>
  </div>
</div>
```

### Dialog with Actions
```html
<flux-dialog heading="Confirm Action" description="Are you sure?">
  <p>This action cannot be undone.</p>
  <form method="dialog" slot="actions">
    <button class="flux-btn" value="cancel">Cancel</button>
    <button class="flux-btn flux-btn-primary" value="confirm">Confirm</button>
  </form>
</flux-dialog>
```

### Navigation Layout
```html
<flux-side-nav id="main-nav">
  <span slot="header">Logo</span>
  <flux-side-nav-item icon="dashboard" v2>Dashboard</flux-side-nav-item>
  <flux-side-nav-item icon="settings" v2>Settings</flux-side-nav-item>
</flux-side-nav>
```

## Key Features

- **Framework-agnostic**: Works with React, Vue, Angular, vanilla JS
- **Accessible**: WCAG 2.1 compliant with proper ARIA attributes
- **Responsive**: Mobile-first design with breakpoint utilities
- **Themeable**: CSS custom properties for customization
- **Consistent**: Unified design system across all components
- **TypeScript support**: Full type definitions included

## Workflow

1. **Identify the need**: Determine which component or utility class fits the requirement
2. **Check references**: Look up detailed usage in the appropriate reference file
3. **Implement**: Use the code examples provided
4. **Customize**: Apply CSS variables, classes, or props as needed
5. **Validate**: Ensure accessibility and responsiveness

## Important Notes

- **Use Flux CSS classes for layout, spacing, typography** — prefer `className` with utilities (flux-flex, flux-pad-md, flux-gap-sm, flux-text-md, etc.) over inline `style` when a Flux class exists. See ui-flexbox, helper-spacing, ui-typography.
- Always use `v2` attribute on flux-icon for the latest Google Material Icons
- Components expose CSS parts (::part()) for deep customization
- Use `.flux-typeset` on containers to auto-style nested HTML elements
- Grid system uses 12 columns with responsive breakpoints (xs, sm, md, lg, xl)
- Most form elements require proper labels or aria-labels for accessibility
- Events use CustomEvent with `detail` property for data
- React wrappers must be created with @lit/react's createComponent

## Troubleshooting

- **Components not rendering**: Ensure scripts are loaded before using components
- **Styles not applied**: Verify flux-styles.css is linked
- **React events not firing**: Map events in createComponent's events object
- **Icons not showing**: Add `v2` attribute to flux-icon
- **Layout issues**: Check that parent containers have proper height for flex layouts

For detailed information on any component or utility, refer to the specific file in the `references/` directory.
