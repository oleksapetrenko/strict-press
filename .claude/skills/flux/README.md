# Flux Agent Skill

This directory contains an Agent Skills-compliant skill for the Flux component library.

## Structure

```
flux/
├── SKILL.md              # Main skill file with YAML frontmatter (REQUIRED)
├── README.md             # This file
└── references/           # Detailed documentation
    ├── flux-library.md                      # Overview & getting started
    ├── FLUX_COMPONENTS_REFERENCE.md        # All 24 components quick reference
    │
    ├── form-inputs.md                       # Text, textarea, select, date, search
    ├── form-checkboxes.md                   # Checkbox styling
    ├── form-radios.md                       # Radio button styling
    ├── form-switches.md                     # Toggle switches
    │
    ├── ui-buttons.md                        # Button styles & variations
    ├── ui-typography.md                     # Text & heading styles
    ├── ui-tables.md                         # Table styling
    ├── ui-flexbox.md                        # Flexbox utilities
    ├── ui-button-toggles.md                 # Radio/checkbox button groups
    ├── ui-skeleton.md                       # Loading skeletons
    ├── ui-grid.md                           # 12-column grid system
    │
    ├── helper-spacing.md                    # Margin & padding utilities
    ├── helper-borders.md                    # Border utilities
    ├── helper-elevations.md                 # Shadow utilities
    │
    ├── zeroheight-button-single.md          # Button testing examples
    ├── zeroheight-button-playground.md      # Interactive button demo
    ├── zeroheight-button-compound.md        # Button patterns
    └── zeroheight-badge-playground.md       # Interactive badge demo
```

## Compliance with Agent Skills Specification

This skill follows the [Agent Skills specification](https://agentskills.io/specification):

✅ **Required**: `SKILL.md` with YAML frontmatter
✅ **Name format**: Lowercase alphanumeric with hyphens (matches directory name)
✅ **Description**: Clear, keyword-rich description of functionality and usage
✅ **Progressive disclosure**: Main instructions in SKILL.md (~2000 tokens), detailed docs in references/
✅ **Organization**: Supporting documentation in `references/` subdirectory
✅ **Metadata**: License, compatibility, allowed-tools defined

## Usage

### For AI Agents

Load this skill to help users implement Flux components:

```
Use the skill at /path/to/flux to help me create a form with Flux components
```

### For Developers

Reference the documentation when implementing Flux in your application:

1. Start with `SKILL.md` for overview and quick start
2. Check `references/flux-library.md` for installation and setup
3. Use `references/FLUX_COMPONENTS_REFERENCE.md` for quick component lookup
4. Refer to specific reference files for detailed usage

## Validation

Validate this skill structure using the skills-ref tool:

```bash
skills-ref validate ./flux
```

## What This Skill Covers

- **24 Web Components**: Custom elements (flux-badge, flux-dialog, flux-card, etc.)
- **Form Styling**: Inputs, checkboxes, radios, switches
- **UI Elements**: Buttons, typography, tables, skeleton loaders
- **Layout Systems**: 12-column grid, flexbox utilities
- **Helper Classes**: Spacing, borders, elevations
- **Framework Integration**: React, Vue, Angular support
- **Installation Methods**: NPM package and CDN script tags

## Updates

When updating documentation:
1. Update `SKILL.md` frontmatter metadata if needed
2. Keep SKILL.md concise (overview and patterns only)
3. Add detailed documentation to appropriate files in `references/`
4. Update this README if structure changes

## Links

- [Flux Repository](https://github.com/outcomesone/flux)
- [Storybook Documentation](http://localhost:6006)
- [Agent Skills Specification](https://agentskills.io/specification)
