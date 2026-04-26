# Form Radios

CSS classes for styling native HTML radio button inputs for single-choice selections.

## Accessibility

To meet accessibility guidelines, radio inputs must have an `id` with a matching label `for` attribute.

## Basic Radios

Create radios by wrapping input and label inside a `.flux-form-control` container.

Radios are typically grouped together. Assign the same `name` value to make radios part of a group.

```html
<div class="flux-form-control">
  <input type="radio" id="radio1" name="group1" checked />
  <label for="radio1">A radiobox - marked by default</label>
</div>

<div class="flux-form-control">
  <input type="radio" id="radio2" name="group1" />
  <label for="radio2">A radiobox - unmarked by default</label>
</div>

<div class="flux-form-control">
  <input type="radio" id="radio3" name="group1" disabled />
  <label for="radio3">A disabled radiobox</label>
</div>
```

### States
- Unchecked
- Checked
- Disabled

## Inline Radios

Arrange radios inline with `.flux-form-control-inline` container.

```html
<div class="flux-form-control-inline">
  <input type="radio" id="radio4" name="group2" checked />
  <label for="radio4">Option 1</label>
</div>

<div class="flux-form-control-inline">
  <input type="radio" id="radio5" name="group2" />
  <label for="radio5">Option 2</label>
</div>

<div class="flux-form-control-inline">
  <input type="radio" id="radio6" name="group2" disabled />
  <label for="radio6">Option 3</label>
</div>
```

## Hidden Labels

Radios always require a sibling label to style correctly, even if invisible.

Apply `aria-hidden="true"` to the label and `aria-label` to the radio. No `id` or `for` needed.

```html
<div class="flux-form-control-inline">
  <input type="radio" name="group3" checked aria-label="A standalone radiobox" />
  <label aria-hidden="true"></label>
</div>

<div class="flux-form-control-inline">
  <input type="radio" name="group3" aria-label="A standalone radiobox" />
  <label aria-hidden="true"></label>
</div>
```

## Usage Tips

- Always group related radios with the same `name` attribute
- Only one radio can be selected per group
- Provide accessible labels or aria-labels
- Use `.flux-form-control` for vertical stacking
- Use `.flux-form-control-inline` for horizontal layout
- Disabled radios cannot be interacted with
- At least one option should be selected by default in most cases

## Common Patterns

### Radio Group
```html
<fieldset class="flux-form">
  <legend>Choose an option</legend>
  <div class="flux-form-control">
    <input type="radio" id="opt1" name="options" checked />
    <label for="opt1">Option 1</label>
  </div>
  <div class="flux-form-control">
    <input type="radio" id="opt2" name="options" />
    <label for="opt2">Option 2</label>
  </div>
  <div class="flux-form-control">
    <input type="radio" id="opt3" name="options" />
    <label for="opt3">Option 3</label>
  </div>
</fieldset>
```

### Inline Radio Group
```html
<fieldset class="flux-form">
  <legend>Select preference</legend>
  <div class="flux-form-control-inline">
    <input type="radio" id="yes" name="preference" />
    <label for="yes">Yes</label>
  </div>
  <div class="flux-form-control-inline">
    <input type="radio" id="no" name="preference" />
    <label for="no">No</label>
  </div>
  <div class="flux-form-control-inline">
    <input type="radio" id="maybe" name="preference" checked />
    <label for="maybe">Maybe</label>
  </div>
</fieldset>
```
