# Next.js Scaffold

Built-in bundler. App Router (Next.js 13+).

## Structure

```
project-name/
├── package.json
├── .gitignore
├── tsconfig.json (if TypeScript)
├── next.config.js
├── public/FOLDER.md
└── src/
    ├── FOLDER.md
    ├── app/
    │   ├── FOLDER.md
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── globals.css
    └── [architecture folders]
```

## Key Files

**package.json:**
```json
{
  "name": "project-name",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "type-check": "tsc --noEmit"
  },
  "dependencies": { "react": "^18.3.1", "react-dom": "^18.3.1", "next": "^14.2.5" },
  "devDependencies": {
    "typescript": "^5.5.3",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@types/node": "^20.14.11"
  }
}
```

**next.config.js:** `const nextConfig = {}; module.exports = nextConfig`

**src/app/layout.tsx:** Metadata, html/body, children

**src/app/page.tsx:** main, h1 "Welcome to [Project Name]", p "Your minimal Next.js app is ready."
