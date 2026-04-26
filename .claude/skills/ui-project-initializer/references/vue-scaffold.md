# Vue Scaffold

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
    ├── main.ts|js
    ├── App.vue
    ├── style.css
    └── [architecture folders]
```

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
    "type-check": "vue-tsc --noEmit"
  },
  "dependencies": { "vue": "^3.4.31" },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.1.0",
    "vite": "^5.4.2",
    "typescript": "^5.5.3",
    "vue-tsc": "^2.0.26"
  }
}
```

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({ plugins: [vue()] })
```

**src/main.ts:** createApp(App).mount('#app')

**src/App.vue:** script setup, template with h1 "Welcome to [Project Name]", p "Your minimal Vue app is ready."
