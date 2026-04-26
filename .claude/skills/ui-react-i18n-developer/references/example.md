# UI React i18n Developer — Examples

Code examples referenced from [rules.md](rules.md) and [best-practices.md](best-practices.md).

---

## React/Next.js Implementation Pattern

```typescript
const { t } = useTranslation('common');

// Basic translation
<h1>{t('welcome.title')}</h1>

// With interpolation
<p>{t('greeting', { name: userName })}</p>

// With pluralization
<span>{t('items', { count: itemCount })}</span>
```

---

## RTL CSS Example

```css
.element {
  margin-inline-start: 1rem;
  padding-inline-end: 0.5rem;
}
```

---

## Translation Files

### Domain namespace (`domain_billing.json`, EN)

```json
{
  "payment_method": {
    "card": "Card",
    "cash": "Cash"
  }
}
```

---

## Backend → Frontend Contract Examples

### API options response (backend sends leaf key only)

```json
{
  "options": [
    { "value": "card", "i18n_key": "card" },
    { "value": "cash", "i18n_key": "cash" }
  ]
}
```

Frontend:
```ts
t(`domain_billing.payment_method.${opt.i18n_key}`);
```

### API error response (backend sends leaf key only)

```json
{
  "error": {
    "i18n_key": "email_taken",
    "params": { "email": "a@b.com" }
  }
}
```

Frontend:
```ts
t(`api.user.${error.i18n_key}`, error.params);
```

### Error with interpolation param

Translation file (`public/locales/en/api.json`):
```json
{
  "user": {
    "email_taken": "Email {{email}} is already in use."
  }
}
```

Backend response (leaf key only):
```json
{
  "error": {
    "i18n_key": "email_taken",
    "params": { "email": "a@b.com" }
  }
}
```

Frontend usage (UI adds path):
```ts
t(`api.user.${error.i18n_key}`, error.params);
```

---

## Domain promotion example

Backend sends leaf key `first_name` in both cases:

- Key was in `feature_patient_details.first_name`
- A new feature also needs "First name"
- → Create `domain_person.first_name` in locale files
- → Update UI: `t('domain_person.' + key)` instead of `t('feature_patient_details.' + key)` (and same for the other feature)
- → Remove `first_name` from `feature_patient_details` locale files
- Backend unchanged — still sends `first_name`
