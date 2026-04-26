# UI Element: Typography

CSS classes for styling headings, body text, links, lists, and other text elements.

## Heading Styles

Use the following hierarchy rules:
- Use Title no more than once per page or modal
- Use Heading for most other headings
- Use Heading-Sm with Headings for additional hierarchy
- Display and Display-Sm should be used sparingly for additional focus
- Subheading should be used sparingly as section separators

### Heading Classes and Sizes

| Class | HTML | Size |
|-------|------|------|
| `.flux-text-title` | `.flux-typeset h1` | 2.4rem (24px) |
| `.flux-text-display` | `.flux-typeset h2` | 2.2rem (22px) |
| `.flux-text-display-sm` | `.flux-typeset h3` | 2.1rem (21px) |
| `.flux-text-heading` | `.flux-typeset h4` | 1.8rem (18px) |
| `.flux-text-heading-sm` | `.flux-typeset h5` | 1.6rem (16px) |
| `.flux-text-subheading` | `.flux-typeset h6` | 1.2rem (12px) |

```html
<div class="flux-typeset">
  <h1>Title Heading</h1>
  <h2>Display Heading</h2>
  <h3>Display Small Heading</h3>
  <h4>Heading</h4>
  <h5>Small Heading</h5>
  <h6>Subheading</h6>
</div>

<!-- Or use classes directly -->
<h1 class="flux-text-title">Title</h1>
<h2 class="flux-text-heading">Heading</h2>
```

## Body Text

Weak and Small text provide additional hierarchy for less important content.

| Class | Size | Usage |
|-------|------|-------|
| `.flux-text-body` | 1.4rem (14px) | Default body text |
| `.flux-text-body-weak` | 1.4rem (14px) | Helper text, keyboard hints |
| `.flux-text-small` or `.flux-typeset small` | 1.2rem (12px) | Citations, legal text |
| `.flux-text-small-weak` | 1.2rem (12px) | Small muted text |
| `.flux-text-label` or `.flux-typeset label` | 1.4rem (14px) | Form labels |

```html
<p class="flux-text-body">Regular body text</p>
<p class="flux-text-body-weak">Muted helper text</p>
<small class="flux-text-small">Small text for citations</small>
<label class="flux-text-label">Form Label</label>
```

## Color Classes

Apply semantic colors to text:

```html
<p class="flux-text-color-error">Error text</p>
<p class="flux-text-color-warning">Warning text</p>
<p class="flux-text-color-success">Success text</p>
<p class="flux-text-color-informational">Info text</p>
<p class="flux-text-color-brand">Brand color text</p>
```

## Links

```html
<a href="#" class="flux-text-link">Link text</a>

<!-- Auto-styled in .flux-typeset -->
<div class="flux-typeset">
  <a href="#">Automatically styled link</a>
</div>
```

## Text Formatting

```html
<b class="flux-text-bold">Bold text</b>
<strong class="flux-text-bold">Strong text</strong>
<em class="flux-text-italic">Italic text</em>

<!-- Auto-styled in .flux-typeset -->
<div class="flux-typeset">
  <b>Bold</b>
  <strong>Strong</strong>
  <em>Italic</em>
</div>
```

## Text Transform

```html
<p class="flux-text-capitalize">the quick BROWN Fox jumped</p>
<!-- Output: The Quick Brown Fox Jumped -->

<p class="flux-text-capitalize-first">the quick BROWN Fox jumped</p>
<!-- Output: The quick BROWN Fox jumped -->

<p class="flux-text-lowercase">the quick BROWN Fox jumped</p>
<!-- Output: the quick brown fox jumped -->
```

## Lists

```html
<div class="flux-typeset">
  <ul>
    <li>Unordered list item 1</li>
    <li>Unordered list item 2
      <ul>
        <li>Nested item</li>
      </ul>
    </li>
  </ul>

  <ol>
    <li>Ordered list item 1</li>
    <li>Ordered list item 2
      <ol>
        <li>Nested item</li>
      </ol>
    </li>
  </ol>
</div>

<!-- Or use classes directly -->
<ul class="flux-unordered-list">
  <li>Item</li>
</ul>
<ol class="flux-ordered-list">
  <li>Item</li>
</ol>
```

## Blockquotes

```html
<div class="flux-typeset">
  <blockquote>
    <p>Blockquote text can be nested...</p>
    <blockquote>
      <p>...like this</p>
    </blockquote>
  </blockquote>
</div>

<!-- Or use class directly -->
<blockquote class="flux-text-blockquote">
  <p>Quote text</p>
</blockquote>
```

## Code

```html
<div class="flux-typeset">
  <code>inline code</code>

  <pre><code>// Block code
line 1 of code
line 2 of code</code></pre>
</div>

<!-- Or use classes directly -->
<code class="flux-text-code">inline code</code>
```

## Horizontal Rule

```html
<div class="flux-typeset">
  <hr />
</div>

<!-- Or use class directly -->
<hr class="flux-text-rule" />
```

## Usage with .flux-typeset

Apply `.flux-typeset` to a container to automatically style all nested typography elements:

```html
<div class="flux-typeset">
  <h1>Automatically styled heading</h1>
  <p>Automatically styled paragraph with <a href="#">links</a> and <b>bold text</b>.</p>
  <ul>
    <li>Automatically styled list</li>
  </ul>
</div>
```

## All Typography Classes

### Headings
- `.flux-text-title`
- `.flux-text-display`
- `.flux-text-display-sm`
- `.flux-text-heading`
- `.flux-text-heading-sm`
- `.flux-text-subheading`

### Body
- `.flux-text-body`
- `.flux-text-body-weak`
- `.flux-text-small`
- `.flux-text-small-weak`
- `.flux-text-label`

### Colors
- `.flux-text-color-error`
- `.flux-text-color-warning`
- `.flux-text-color-success`
- `.flux-text-color-informational`
- `.flux-text-color-brand`

### Formatting
- `.flux-text-link`
- `.flux-text-bold`
- `.flux-text-italic`
- `.flux-text-capitalize`
- `.flux-text-capitalize-first`
- `.flux-text-lowercase`

### Lists & Others
- `.flux-unordered-list`
- `.flux-ordered-list`
- `.flux-text-blockquote`
- `.flux-text-code`
- `.flux-text-rule`

### Container
- `.flux-typeset` - Auto-styles all nested elements
- `.flux-element-styles` - Comprehensive element styling
