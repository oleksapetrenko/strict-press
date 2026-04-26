# UI React i18n Developer — Best Practices

## Core Principles

- Ensure all user-facing text is internationalized and supports localization
- Never hardcode user-facing strings; extract to translation files
- Design layouts for text expansion (some languages need 30–50% more space)

---

## Web Application i18n

### React/Next.js Applications

- Use i18next and react-i18next for web applications
- Implement namespace-based translation organization
- Use interpolation for dynamic values in translations
- Leverage pluralization features for count-based text
- Implement context-based translations where needed
- Bootstrap in app entry: init with default language, fallback locale, path to JSON (e.g. `public/locales/{{lng}}/{{ns}}.json`). If the project already has i18n, follow existing pattern and paths.

### Nuxt.js Applications

- Use @nuxtjs/i18n module for Vue applications
- Implement SEO best practices with localized routes
- Use `useI18n` composable for translations
- Leverage lazy loading for translation files

---

## React Native/Expo Applications

### Mobile i18n Setup

- Use expo-localization for React Native apps
- Use react-native-i18n or i18n-js for translations
- Detect device locale automatically
- Support fallback languages

### Mobile-Specific Considerations

- Support RTL (right-to-left) layouts
- Ensure proper text scaling for accessibility
- Handle device locale changes dynamically
- Test on devices with different system languages

---

## Translation File Organization

### File structure (generic example)

```
locales/
  en/
    common.json
    auth.json
    errors.json
  es/
    common.json
    auth.json
    errors.json
  fr/
    common.json
    auth.json
    errors.json
```

For project-specific structure (namespaces, paths), see [rules.md](rules.md). Follow project convention; if none, suggest structure and confirm with user.

**Key naming:** See [rules.md](rules.md). Use descriptive, hierarchical keys where appropriate. Avoid embedding HTML in translations when possible. Keep translations context-aware and meaningful.

---

## Locale-Aware Formatting

### Date and Time

- Use Intl.DateTimeFormat for date formatting
- Respect user's locale preferences
- Store dates in UTC, display in local timezone
- Support multiple date format preferences

### Numbers and Currency

- Use Intl.NumberFormat for number formatting
- Display currency in user's preferred format
- Handle decimal and thousand separators by locale
- Support right-to-left number display where needed

### Sorting and Comparison

- Use Intl.Collator for locale-aware string comparison
- Implement locale-specific sorting rules
- Handle diacritics and special characters correctly

---

## RTL (Right-to-Left) Support

### Layout Considerations

- Use CSS logical properties (margin-inline-start, padding-inline-end)
- Implement bidirectional text support
- Mirror UI layouts for RTL languages (Arabic, Hebrew, etc.)
- Test thoroughly with RTL languages

---

## Development Guidelines

- Never hardcode user-facing strings
- Extract all text to translation files
- Use ICU message format for complex translations
- Implement fallback mechanisms for missing translations
- Support language switching without page reload

## Content Considerations

- Avoid text in images; use CSS/SVG text when possible
- Design flexible layouts that accommodate text expansion
- Use icons with text labels, not icons alone
- Consider cultural differences in imagery and color

## Testing Requirements

- Test with pseudolocalization during development
- Verify text doesn't overflow containers
- Test with actual translations before release
- Verify RTL layout with native speakers
- Test currency and date formats across locales

---

## State Management for i18n

### Storing User Preferences

- Use Zustand or React Context for language state
- Persist language preference (localStorage, AsyncStorage)
- Sync language preference with user account
- Handle server-side rendering with correct locale

### Data Fetching

- Use TanStack React Query for caching translated content when applicable
- Invalidate queries on language change when needed
- Fetch locale-specific content from APIs
- Handle translation loading states gracefully

---

## Error Handling

- Provide translated error messages
- Implement fallback to default language for missing translations
- Log missing translation keys in development
- Handle RTL/LTR text direction in error displays
- Use Zod for runtime validation with localized error messages
