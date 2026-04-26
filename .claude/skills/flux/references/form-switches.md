# Form Switches

CSS classes for styling toggle switch controls using native checkbox inputs.

## Accessibility

To meet accessibility guidelines, switch inputs must have:
- An `id` attribute
- `role="switch"` attribute
- A label with matching `for` attribute

## Basic Switches

Create switches by wrapping a checkbox input and label in a container with both `.flux-form-control` and `.flux-switch` classes.

```html
<div class="flux-form-control flux-switch">
  <input type="checkbox" role="switch" id="switch1" checked />
  <label for="switch1">A switch - On by default</label>
</div>

<div class="flux-form-control flux-switch">
  <input type="checkbox" role="switch" id="switch2" />
  <label for="switch2">A switch - off by default</label>
</div>

<div class="flux-form-control flux-switch">
  <input type="checkbox" role="switch" id="switch3" disabled />
  <label for="switch3">A disabled switch</label>
</div>
```

### States
- Off (unchecked)
- On (checked)
- Disabled

## Inline Switches

Arrange switches inline with `.flux-form-control-inline` container.

```html
<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" role="switch" id="switch4" checked />
  <label for="switch4">Enable feature</label>
</div>

<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" role="switch" id="switch5" />
  <label for="switch5">Auto-save</label>
</div>

<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" role="switch" id="switch6" disabled />
  <label for="switch6">Disabled option</label>
</div>
```

## Hidden Labels

Switches always require a sibling label to style correctly, even if invisible.

Apply `aria-hidden="true"` to the label and `aria-label` to the switch. No `id` or `for` needed.

```html
<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" role="switch" aria-label="A standalone switch" checked />
  <label aria-hidden="true"></label>
</div>

<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" role="switch" aria-label="A standalone switch" />
  <label aria-hidden="true"></label>
</div>
```

## Block Style Switches

New squared-element switch style using `.flux-switch-block` class.

```html
<div class="flux-form-control flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="switch7" checked />
  <label for="switch7">A switch - On by default</label>
</div>

<div class="flux-form-control flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="switch8" />
  <label for="switch8">A switch - Off by default</label>
</div>

<div class="flux-form-control flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="switch9" disabled />
  <label for="switch9">A disabled switch</label>
</div>
```

### Indeterminate State
Block switches support indeterminate state:

```html
<div class="flux-form-control flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="indeterminate-switch" />
  <label for="indeterminate-switch">An Indeterminate switch</label>
</div>

<button class="flux-btn flux-btn-primary" onclick="toggleIndeterminate()">
  Toggle Indeterminate
</button>

<script>
function toggleIndeterminate() {
  const sw = document.getElementById('indeterminate-switch');
  sw.indeterminate = !sw.indeterminate;
}
</script>
```

## Inline Block Switches

Combine block style with inline layout:

```html
<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="switch10" checked />
  <label for="switch10">Option 1</label>
</div>

<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="switch11" />
  <label for="switch11">Option 2</label>
</div>
```

## Usage Tips

- Always include `role="switch"` for accessibility
- Use switches for settings and preferences that take immediate effect
- Use checkboxes for selections that require submission
- Provide clear labels indicating what the switch controls
- Default state should reflect the most common or safe option
- Use disabled state for unavailable options
- Block style switches provide a modern, squared aesthetic

## Common Patterns

### Settings Panel
```html
<div class="flux-form">
  <h3>Notification Settings</h3>

  <div class="flux-form-control flux-switch">
    <input type="checkbox" role="switch" id="email-notif" checked />
    <label for="email-notif">Email Notifications</label>
  </div>

  <div class="flux-form-control flux-switch">
    <input type="checkbox" role="switch" id="push-notif" checked />
    <label for="push-notif">Push Notifications</label>
  </div>

  <div class="flux-form-control flux-switch">
    <input type="checkbox" role="switch" id="sms-notif" />
    <label for="sms-notif">SMS Notifications</label>
  </div>
</div>
```

### Toggle Feature
```html
<div class="flux-form-control-inline flux-switch">
  <input type="checkbox" class="flux-switch-block" role="switch" id="dark-mode" />
  <label for="dark-mode">Dark Mode</label>
</div>
```
