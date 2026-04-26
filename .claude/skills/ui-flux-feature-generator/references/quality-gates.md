# Code Quality Gates

**ALWAYS** extract nested logic into separate functions when nesting exceeds 3 levels

**ALWAYS** use early returns to reduce nesting

**ALWAYS** extract repeated logic into shared utilities

**ALWAYS** keep functions under 50 lines

**ALWAYS** use environment variables for credentials

**ALWAYS** sanitize user input before rendering

**NEVER** hardcode credentials or API keys

**NEVER** use dangerouslySetInnerHTML with unsanitized data
