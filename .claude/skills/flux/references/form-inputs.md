# Form Inputs

CSS classes for styling native HTML form inputs including text, textarea, select, date picker, and search inputs.

## General Styling

Inputs can be styled by adding a `.flux-form` class to their parent, or styled individually. Labels can be styled with `.flux-typeset` on the parent or individually.

Inputs have no margin by default. Maintain minimum 20px spacing between inputs, easily accomplished with `.flux-grid`.

## Accessibility

To meet accessibility guidelines, inputs must meet one of:
- Be a child of their corresponding label
- Have an `id` with a matching label `for` attribute
- Have an `aria-label` attribute if no visible label

## Text Input

Style text inputs with the `.flux-input` class or by using `.flux-form` on the parent.

```html
<div class="flux-form flux-typeset">
  <label>
    Input Label
    <input value="Input text" placeholder="Placeholder text" />
  </label>
</div>
```

### States
- Normal with value
- Normal with placeholder
- Disabled with value
- Disabled with placeholder

## Textarea

Style textarea inputs with the `.flux-textarea` class.

```html
<div class="flux-form flux-typeset">
  <label>
    Textarea Label
    <textarea placeholder="Placeholder text">Textarea text</textarea>
  </label>
</div>
```

### States
- Normal with value
- Normal with placeholder
- Disabled with value
- Disabled with placeholder

## Select

Style select dropdowns with the `.flux-select` class.

```html
<div class="flux-form flux-typeset">
  <label>
    Select Label
    <select>
      <option>Option 1</option>
      <option>Option 2</option>
      <option>Option 3</option>
    </select>
  </label>
</div>
```

### States
- Normal
- Disabled

## Date Picker

Date pickers use the `.flux-input` class with `type="date"`.

Note: Native HTML5 datepickers are not compatible with IE11.

```html
<div class="flux-form flux-typeset">
  <label>
    Date Label
    <input type="date" value="2018-01-01" />
  </label>
</div>
```

### States
- Normal with value
- Normal with placeholder
- Disabled with value
- Disabled with placeholder

## Search Input

Search inputs must be styled individually with the `.flux-input-search` class.

```html
<div class="flux-form flux-typeset">
  <label>
    Search Label
    <input class="flux-input-search" placeholder="Search..." />
  </label>
</div>
```

### States
- Normal with value
- Normal with placeholder
- Disabled with value
- Disabled with placeholder

## Sizes

Smaller inputs for tighter spaces like headers or toolbars. Sizes are applied per-input, not to entire forms.

### Small (.flux-input-sm, .flux-select-sm)

```html
<div class="flux-form">
  <input class="flux-input-sm" value="Small input" aria-label="Small input" />
  <select class="flux-select-sm" aria-label="Small select">
    <option>Option 1</option>
  </select>
  <input type="date" class="flux-input-sm" aria-label="Small date" />
  <input class="flux-input-search flux-input-sm" aria-label="Small search" />
</div>
```

### Extra Small (.flux-input-xs, .flux-select-xs)

```html
<div class="flux-form">
  <input class="flux-input-xs" value="XS input" aria-label="Extra small input" />
  <select class="flux-select-xs" aria-label="Extra small select">
    <option>Option 1</option>
  </select>
  <input type="date" class="flux-input-xs" aria-label="Extra small date" />
  <input class="flux-input-search flux-input-xs" aria-label="Extra small search" />
</div>
```

## Usage Tips

- Use `.flux-grid` for consistent spacing between inputs
- Combine with `.flux-typeset` for automatic label styling
- Apply `.flux-element-styles` to parent containers for comprehensive styling
- Always provide accessible labels or aria-labels
- Use disabled attribute for non-editable fields
- Use appropriate input types for better mobile keyboards

## Common Patterns

### Form Layout with Grid

```html
<div class="flux-form flux-typeset flux-grid">
  <div class="flux-grid-item-6">
    <label>
      First Name
      <input placeholder="First name" />
    </label>
  </div>
  <div class="flux-grid-item-6">
    <label>
      Last Name
      <input placeholder="Last name" />
    </label>
  </div>
  <div class="flux-grid-item-12">
    <label>
      Comments
      <textarea placeholder="Enter comments"></textarea>
    </label>
  </div>
</div>
```
