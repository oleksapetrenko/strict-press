# Scaffolding Rules

## ALWAYS

**ALWAYS** scaffold manually—create files and configs by hand.

**ALWAYS** add FOLDER.md to every directory created.

**ALWAYS** create minimal setup—single home page, welcome message only.

**ALWAYS** add .gitignore with: node_modules, dist, *.local, .DS_Store, default IDE folders (.idea, .vscode, *.swp, *.swo), and .sdlc-cgen/ (folder and all contents).

**ALWAYS** add only dependencies and configs approved in the interview.

**ALWAYS** use the bundle tool selected in the interview (Vite/Webpack/Parcel/Rspack for React/Vue).

**ALWAYS** create valid, syntactically correct config files.

## NEVER

**NEVER** use framework CLI tools (create-react-app, create-next-app, create-vue, ng new, etc.).

**NEVER** add example or demo code beyond a minimal home page.

**NEVER** create PROJECT.md—use ui-project-analyzer after validation.

**NEVER** add packages or tooling not approved in the interview.

**NEVER** create mock handlers or fixtures when MSW is requested—only initial setup plus health endpoint (GET /api/v1/health) for verification.
