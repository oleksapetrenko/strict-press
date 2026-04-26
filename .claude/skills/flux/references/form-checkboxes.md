# Form Checkboxes

CSS classes for styling native HTML checkbox inputs with multiple variations and sizes.

## Accessibility

To meet accessibility guidelines, checkbox inputs must have an `id` with a matching label `for` attribute.

## Basic Checkboxes

Create checkboxes by wrapping input and label inside a `.flux-form-control` container.

```html
<div class="flux-form-control">
  <input type="checkbox" id="check1" checked />
  <label for="check1">A checkbox - checked by default</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" id="check2" />
  <label for="check2">A checkbox - unchecked by default</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" id="check3" indeterminate/>
  <label for="check3">A checkbox - indeterminate state</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" id="check4" disabled />
  <label for="check4">A disabled checkbox</label>
</div>
```

### States
- Unchecked
- Checked
- Indeterminate
- Disabled

## Inline Checkboxes

Arrange checkboxes inline with `.flux-form-control-inline` container.

```html
<div class="flux-form-control-inline">
  <input type="checkbox" id="check5" checked />
  <label for="check5">Option 1</label>
</div>

<div class="flux-form-control-inline">
  <input type="checkbox" id="check6" />
  <label for="check6">Option 2</label>
</div>
```

## Hidden Labels

Checkboxes always require a sibling label to style correctly, even if invisible.

Apply `aria-hidden="true"` to the label and `aria-label` to the checkbox. No `id` or `for` needed.

```html
<div class="flux-form-control-inline">
  <input type="checkbox" checked aria-label="A checked standalone checkbox" />
  <label aria-hidden="true"></label>
</div>

<div class="flux-form-control-inline">
  <input type="checkbox" aria-label="A standalone checkbox" />
  <label aria-hidden="true"></label>
</div>
```

## Round Checkboxes

Create round checkboxes with the `.flux-checkbox-round` class.

```html
<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-round" id="round-check-1"/>
  <label for="round-check-1">A round checkbox</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" checked class="flux-checkbox-round" id="round-check-2"/>
  <label for="round-check-2">A round checkbox — checked</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" indeterminate class="flux-checkbox-round" id="round-check-3"/>
  <label for="round-check-3">A round checkbox — indeterminate</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" disabled class="flux-checkbox-round" id="round-check-4"/>
  <label for="round-check-4">A round checkbox — disabled</label>
</div>
```

## Checkbox Sizes

Checkboxes come in three sizes: small (default), medium, and large.

### Small (Default)
```html
<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-sm" id="sm-check"/>
  <label for="sm-check">A small sized checkbox</label>
</div>
```

### Medium
```html
<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-md" id="md-check"/>
  <label for="md-check">A medium sized checkbox</label>
</div>
```

### Large
```html
<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-lg" id="lg-check"/>
  <label for="lg-check">A large sized checkbox</label>
</div>
```

### Round Checkbox Sizes
```html
<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-round flux-checkbox-sm" id="round-sm"/>
  <label for="round-sm">Small round checkbox</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-round flux-checkbox-md" id="round-md"/>
  <label for="round-md">Medium round checkbox</label>
</div>

<div class="flux-form-control">
  <input type="checkbox" class="flux-checkbox-round flux-checkbox-lg" id="round-lg"/>
  <label for="round-lg">Large round checkbox</label>
</div>
```

## Usage Tips

- Always provide accessible labels or aria-labels
- Use `.flux-form-control` for vertical stacking
- Use `.flux-form-control-inline` for horizontal layout
- Round checkboxes work with all sizes
- Indeterminate state must be set via JavaScript
- Disabled checkboxes cannot be interacted with
- Group related checkboxes together for better UX

## Common Patterns

### Checkbox Group
```html
<fieldset class="flux-form">
  <legend>Select Options</legend>
  <div class="flux-form-control">
    <input type="checkbox" id="opt1" />
    <label for="opt1">Option 1</label>
  </div>
  <div class="flux-form-control">
    <input type="checkbox" id="opt2" />
    <label for="opt2">Option 2</label>
  </div>
  <div class="flux-form-control">
    <input type="checkbox" id="opt3" />
    <label for="opt3">Option 3</label>
  </div>
</fieldset>
```
