# React Scaffold

Bundle tool from interview (Vite / Webpack / Parcel / Rspack). Vite template below.

## Structure

```
project-name/
├── package.json
├── .gitignore
├── tsconfig.json (if TypeScript)
├── vite.config.js|ts
├── index.html
├── public/FOLDER.md
└── src/
    ├── FOLDER.md
    ├── main.tsx|jsx
    ├── App.tsx|jsx
    ├── App.css
    └── [architecture folders]
```

## Architecture Folders

**Feature-driven:** features/, shared/, hooks/, utils/, types/ (if TS)

**Atomic design:** components/ (atoms, molecules, organisms, templates, pages), hooks/, utils/

## Key Files

**package.json (Vite):**
```json
{
  "name": "project-name",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit"
  },
  "dependencies": { "react": "^18.3.1", "react-dom": "^18.3.1" },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.2",
    "typescript": "^5.5.3",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0"
  }
}
```

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()] })
```

**index.html:** Root div `#root`, script `src="/src/main.tsx"`

**src/main.tsx:** ReactDOM.createRoot, render App in StrictMode

**src/App.tsx:** Minimal—h1 "Welcome to [Project Name]", p "Your minimal React app is ready."

**tsconfig.json:** target ES2020, module ESNext, jsx react-jsx, strict true, include ["src"]
