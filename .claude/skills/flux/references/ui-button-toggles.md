# UI Element: Button Toggles

CSS classes for creating radio and checkbox button groups with button-style appearance.

## Accessibility

Radio/checkbox inputs must have an `id` with matching label `for` attributes.

## Basic Button Toggles (Single Select)

Create button toggles using radio inputs inside `.flux-btn-toggle` container.

All radio inputs in the container should share the same `name` value for proper toggling.

```html
<form class="flux-form">
  <fieldset>
    <legend>Take your pick</legend>
    <div class="flux-btn-toggle">
      <div>
        <input type="radio" id="radio1" name="Options" checked />
        <label for="radio1">Option 1</label>
      </div>
      <div>
        <input type="radio" id="radio2" name="Options" />
        <label for="radio2">Option 2</label>
      </div>
      <div>
        <input type="radio" id="radio3" name="Options" />
        <label for="radio3">Option 3</label>
      </div>
    </div>
  </fieldset>
</form>
```

## Multi-Select Button Toggles

Use checkbox inputs instead of radio for multi-select.

```html
<form class="flux-form">
  <fieldset>
    <legend>Select any number</legend>
    <div class="flux-btn-toggle">
      <div>
        <input type="checkbox" id="checkbox1" checked />
        <label for="checkbox1">Option 1</label>
      </div>
      <div>
        <input type="checkbox" id="checkbox2" />
        <label for="checkbox2">Option 2</label>
      </div>
      <div>
        <input type="checkbox" id="checkbox3" />
        <label for="checkbox3">Option 3</label>
      </div>
    </div>
  </fieldset>
</form>
```

## Sizes

### Small Button Toggles

Use `.flux-btn-toggle-sm` for limited space.

```html
<div class="flux-btn-toggle-sm">
  <div>
    <input type="radio" id="radio4" name="size" />
    <label for="radio4">S</label>
  </div>
  <div>
    <input type="radio" id="radio5" name="size" />
    <label for="radio5">M</label>
  </div>
  <div>
    <input type="radio" id="radio6" name="size" />
    <label for="radio6">L</label>
  </div>
</div>
```

### Extra Small Button Toggles

Use `.flux-btn-toggle-xs` for very tight spaces.

```html
<div class="flux-btn-toggle-xs">
  <div>
    <input type="radio" id="radio7" name="size" />
    <label for="radio7">XS</label>
  </div>
  <div>
    <input type="radio" id="radio8" name="size" />
    <label for="radio8">S</label>
  </div>
  <div>
    <input type="radio" id="radio9" name="size" />
    <label for="radio9">M</label>
  </div>
</div>
```

## Stacked (Vertical) Layout

Use `.flux-btn-toggle-stacked` for vertical orientation. Stacked toggles fill the width of their parent.

```html
<div class="flux-btn-toggle flux-btn-toggle-stacked">
  <div>
    <input type="radio" id="radio10" name="stacked" checked />
    <label for="radio10">Option 1</label>
  </div>
  <div>
    <input type="radio" id="radio11" name="stacked" />
    <label for="radio11">Option 2</label>
  </div>
  <div>
    <input type="radio" id="radio12" name="stacked" />
    <label for="radio12">Option 3</label>
  </div>
</div>
```

## Combined: Small + Stacked

Combine size and orientation modifiers.

```html
<div class="flux-btn-toggle-sm flux-btn-toggle-stacked">
  <div>
    <input type="radio" id="radio13" name="combo" />
    <label for="radio13">Option 1</label>
  </div>
  <div>
    <input type="radio" id="radio14" name="combo" />
    <label for="radio14">Option 2</label>
  </div>
</div>
```

## Common Patterns

### Toolbar Options

```html
<div class="flux-btn-toggle-sm">
  <div>
    <input type="radio" id="view1" name="view" checked />
    <label for="view1">List</label>
  </div>
  <div>
    <input type="radio" id="view2" name="view" />
    <label for="view2">Grid</label>
  </div>
  <div>
    <input type="radio" id="view3" name="view" />
    <label for="view3">Cards</label>
  </div>
</div>
```

### Filter Panel

```html
<form class="flux-form">
  <fieldset>
    <legend>Status Filter</legend>
    <div class="flux-btn-toggle-stacked">
      <div>
        <input type="checkbox" id="active" checked />
        <label for="active">Active</label>
      </div>
      <div>
        <input type="checkbox" id="pending" />
        <label for="pending">Pending</label>
      </div>
      <div>
        <input type="checkbox" id="archived" />
        <label for="archived">Archived</label>
      </div>
    </div>
  </fieldset>
</form>
```

## All Button Toggle Classes

### Containers
- `.flux-btn-toggle` - Default size, horizontal
- `.flux-btn-toggle-sm` - Small size
- `.flux-btn-toggle-xs` - Extra small size
- `.flux-btn-toggle-stacked` - Vertical orientation (combine with size classes)

## Usage Tips

- Use radio inputs for single-select (mutually exclusive)
- Use checkbox inputs for multi-select
- Always use same `name` for radio inputs in a group
- Combine stacked with size classes as needed
- Wrap in fieldset with legend for better accessibility
- Use labels for proper click target areas
- Perfect for toolbars, filters, and view switchers
