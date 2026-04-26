# Screenshot Comparison Checklist

Visual validation for comparing two static screenshots (design vs implementation). Validate each item by direct visual inspection. Record discrepancies.

**Note**: Items 29–31 (list item count, card count, chart bar count) are for internal validation only. Do NOT include them in reported issues per [rules.md](rules.md) Exclusions—data-related differences are never reported.

- Section count matches (same number of major sections)
- Section stacking order matches (top-to-bottom)
- Layout direction matches per section (row / column / grid)
- Element order matches (left-to-right, top-to-bottom within sections)
- Visual grouping matches (which elements appear in same row/column)
- Every visible element in design appears in implementation (by position or label)
- No extra elements in implementation beyond design
- Visible text matches (exact content)
- Casing matches (uppercase, lowercase, capitalize)
- Truncation behavior matches (truncated or not)
- Punctuation matches (colons, periods, commas)
- Font size matches
- Font weight matches (bold vs regular)
- Text alignment matches (left, center, right)
- Text decoration matches (underline, strikethrough present or absent)
- Text color matches
- Background color matches
- Border color matches
- Icon color matches
- Opacity matches (faded vs solid)
- Horizontal alignment matches (left / center / right)
- Vertical alignment matches (top / middle / bottom)
- Gaps between elements match
- Space between element and container matches
- List item count matches *(internal only; do not report per rules Exclusions)*
- Card count matches *(internal only; do not report per rules Exclusions)*
- Chart bar count matches (or equivalent data series) *(internal only; do not report per rules Exclusions)*
- Series visibility matches (visible or hidden)

---

## Discrepancy Output

For each discrepancy:

```json
{
  "element": "Element identifier (label or position)",
  "attribute": "Attribute identifier",
  "expected": "Value from design screenshot",
  "actual": "Value in implementation screenshot",
  "severity": "blocking" | "non-blocking"
}
```

**blocking**: Element missing; wrong layout structure or order; wrong text content; wrong font size/weight; illegible or truncated; wrong color; wrong item count; content clipped when it should not be.

**non-blocking**: Alignment difference; spacing difference; color shade difference; shadow difference; icon size difference.
