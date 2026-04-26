# UI React Design Token Developer — Examples

Code examples referenced from [rules.md](rules.md).

---

## Output Format Examples

### CSS Variables

```css
:root {
  --color-primary: #3B82F6;
  --font-size-base: 1rem;
  --spacing-4: 1rem;
  --border-radius-md: 0.5rem;
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
}
```

### TypeScript Constants

```typescript
export const tokens = {
  colors: { primary: '#3B82F6' },
  typography: { fontSize: { base: '1rem' } },
  spacing: { 4: '1rem' },
  borders: { radius: { md: '0.5rem' } },
  shadows: { md: '0 4px 6px rgba(0, 0, 0, 0.1)' },
} as const;
```

### JSON (W3C Design Tokens)

```json
{
  "colors": {
    "primary": {
      "$value": "#3B82F6",
      "$type": "color"
    }
  },
  "spacing": {
    "4": {
      "$value": "1rem",
      "$type": "dimension"
    }
  }
}
```

### SCSS Variables

```scss
$color-primary: #3B82F6;
$font-size-base: 1rem;
$spacing-4: 1rem;

// Maps for scales
$spacing-scale: (4: 1rem, 8: 2rem);
```

### Tailwind Config

```javascript
module.exports = {
  theme: {
    extend: {
      colors: { primary: '#3B82F6' },
      fontSize: { base: '1rem' },
      spacing: { 4: '1rem' },
    },
  },
};
```

### Hardcoded Value Comments

When extracting from hardcoded sources, include usage context:

```css
/* Primary accent - Used in: Button backgrounds, Link hover */
/* Source: logo.svg fill="#3B82F6" */
--color-accent-blue: #3B82F6;
```

---

## Common Naming Patterns

### Numeric Scales
- `spacing-1` through `spacing-10` (or 4, 8, 12, 16, 20, etc.)
- `font-size-xs`, `font-size-sm`, `font-size-md`, `font-size-lg`, `font-size-xl`

### Semantic Names
- `color-primary`, `color-secondary`, `color-tertiary`
- `color-success`, `color-error`, `color-warning`, `color-info`
- `color-text-primary`, `color-text-secondary`, `color-text-disabled`

### Component-Specific
- `button-padding`, `button-border-radius`
- `card-shadow`, `card-border-color`

### State-Based
- `color-hover`, `color-active`, `color-focus`, `color-disabled`

---

## Token Naming from Assets

### Figma asset constants → token names
```
imgLine2       → color-line-2-fill, border-line-2-stroke
imgBackground  → color-background-fill
imgIcon        → color-icon-fill, color-icon-stroke
```

### Property type suffixes
```
fill attribute       → -fill suffix
stroke attribute     → -stroke suffix
stroke-width         → -width suffix
opacity attribute    → -opacity suffix
```
