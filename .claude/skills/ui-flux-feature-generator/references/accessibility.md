# Accessibility Patterns

**ALWAYS** use aria-label for icon-only buttons

**ALWAYS** use aria-labelledby or aria-describedby for form inputs

**ALWAYS** use aria-expanded for collapsible components

**ALWAYS** use aria-hidden for decorative elements

**ALWAYS** use aria-live for dynamic content updates

**ALWAYS** use aria-invalid for form validation errors

**ALWAYS** use aria-required for required form fields

**ALWAYS** use role when semantic HTML is insufficient

**ALWAYS** use semantic HTML (button, nav, form, proper heading hierarchy); NEVER use div with onClick for buttons

**ALWAYS** ensure tab order follows logical flow

**ALWAYS** ensure Escape key closes modals and dialogs

**ALWAYS** ensure Arrow keys work for lists and menus

**ALWAYS** ensure Enter and Space activate interactive elements

**ALWAYS** ensure Home and End work for list navigation

**ALWAYS** maintain logical focus order

**ALWAYS** use visible focus indicators (minimum 2px outline) for interactive elements

**ALWAYS** trap focus within modals when open

**ALWAYS** return focus to the trigger element when modal closes or async action completes

**ALWAYS** use role="alert" and aria-live for error messages

**NEVER** allow focus to escape modals when open

**NEVER** create keyboard traps that prevent users from navigating away
