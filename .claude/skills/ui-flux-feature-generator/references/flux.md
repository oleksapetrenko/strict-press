# Flux Design System Rules

**ALWAYS** use Flux components for UI primitives (buttons, inputs, cards, dialogs, badges, navigation, etc.) per the flux skill or local flux/references/

**ALWAYS** follow the flux skill (or local flux/references/) when selecting and using Flux components

**ALWAYS** use existing Flux CSS utility classes and design tokens; do not introduce custom design tokens for Flux-covered use cases

**NEVER** create custom design system components when a Flux equivalent exists

**NEVER** wrap Flux components in redundant divs for layout when Flux layout utilities apply

**ALWAYS** fix Lit/class-field shadowing issues when they appear (e.g. use wrapper component or slot pattern per ui-flux-component-generator skill)

**ALWAYS** use the same Flux component version and API as the rest of the project
