# UI Element: Tables

CSS classes for styling native HTML table elements with clickable and selected row states.

## Basic Table

Apply `.flux-table` class to native HTML tables or use `.flux-element-styles` on a parent container to auto-style all tables.

```html
<table class="flux-table">
  <thead>
    <th>Patient</th>
    <th>DOB</th>
    <th>Phone</th>
  </thead>
  <tbody>
    <tr>
      <td>Robbins, Steve</td>
      <td>9/15/1954</td>
      <td>555-555-5555</td>
    </tr>
    <tr>
      <td>Watson, Alisha</td>
      <td>9/15/1954</td>
      <td>555-555-5555</td>
    </tr>
  </tbody>
</table>
```

## Clickable Rows

Add hover state to indicate rows are clickable with `.flux-clickable-row`.

```html
<table class="flux-table">
  <thead>
    <th>Name</th>
    <th>Email</th>
  </thead>
  <tbody>
    <tr class="flux-clickable-row" onclick="handleRowClick()">
      <td>John Doe</td>
      <td>john@example.com</td>
    </tr>
    <tr class="flux-clickable-row" onclick="handleRowClick()">
      <td>Jane Smith</td>
      <td>jane@example.com</td>
    </tr>
  </tbody>
</table>
```

## Selected Row

Mark a row as selected with `.flux-selected-row`.

```html
<table class="flux-table">
  <thead>
    <th>Name</th>
    <th>Email</th>
  </thead>
  <tbody>
    <tr>
      <td>John Doe</td>
      <td>john@example.com</td>
    </tr>
    <tr class="flux-selected-row">
      <td>Jane Smith</td>
      <td>jane@example.com</td>
    </tr>
    <tr>
      <td>Bob Johnson</td>
      <td>bob@example.com</td>
    </tr>
  </tbody>
</table>
```

## Auto-Styling with .flux-element-styles

Apply `.flux-element-styles` to a parent container to automatically style all tables:

```html
<div class="flux-element-styles">
  <table>
    <thead>
      <th>Column 1</th>
      <th>Column 2</th>
    </thead>
    <tbody>
      <tr>
        <td>Data 1</td>
        <td>Data 2</td>
      </tr>
    </tbody>
  </table>
</div>
```

## Common Patterns

### Table with Actions

```html
<table class="flux-table">
  <thead>
    <th>Patient</th>
    <th>DOB</th>
    <th>Phone</th>
    <th></th>
  </thead>
  <tbody>
    <tr>
      <td>Robbins, Steve</td>
      <td>9/15/1954</td>
      <td>555-555-5555</td>
      <td>
        <button class="flux-btn flux-btn-square-sm">
          <flux-icon icon="delete" size="small" v2></flux-icon>
        </button>
      </td>
    </tr>
  </tbody>
</table>
```

### Selectable Table Rows

```html
<table class="flux-table">
  <thead>
    <th>
      <div class="flux-form-control-inline">
        <input type="checkbox" id="selectAll" aria-label="Select all" />
        <label aria-hidden="true"></label>
      </div>
    </th>
    <th>Name</th>
    <th>Email</th>
  </thead>
  <tbody>
    <tr class="flux-clickable-row">
      <td>
        <div class="flux-form-control-inline">
          <input type="checkbox" id="row1" aria-label="Select row" />
          <label aria-hidden="true"></label>
        </div>
      </td>
      <td>John Doe</td>
      <td>john@example.com</td>
    </tr>
  </tbody>
</table>
```

## All Table Classes

- `.flux-table` - Basic table styling
- `.flux-clickable-row` - Adds hover state to row
- `.flux-selected-row` - Marks row as selected
- `.flux-element-styles` - Auto-styles all tables in container

## Usage Tips

- Use `.flux-clickable-row` to indicate interactive rows
- Combine `.flux-clickable-row` and `.flux-selected-row` for selectable lists
- Use `.flux-element-styles` on parent containers for automatic styling
- Tables automatically include proper spacing and borders
- Consider responsive design for mobile viewports (horizontal scroll or collapsed rows)
