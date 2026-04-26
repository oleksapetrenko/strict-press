# Angular Scaffold

Vite + esbuild build system via @angular/build. Standalone components. Angular 20 LTS.

## Structure

```
project-name/
├── package.json
├── .gitignore
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json (if testing)
├── public/FOLDER.md
└── src/
    ├── FOLDER.md
    ├── main.ts
    ├── index.html
    ├── styles.css
    └── app/
        ├── FOLDER.md
        ├── app.component.ts
        ├── app.component.html
        ├── app.component.css
        ├── app.component.spec.ts (if testing)
        ├── app.config.ts
        ├── app.routes.ts
        └── [architecture folders]
```

## Architecture Folders

**Feature-driven:** features/, shared/, core/, models/, utils/

**Atomic design:** components/ (atoms, molecules, organisms, templates, pages), core/, models/, utils/

## Key Files

**package.json:**
```json
{
  "name": "project-name",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "ng serve",
    "build": "ng build",
    "type-check": "tsc --noEmit -p tsconfig.app.json",
    "watch": "ng build --watch --configuration development"
  },
  "dependencies": {
    "@angular/animations": "^20.0.0",
    "@angular/common": "^20.0.0",
    "@angular/compiler": "^20.0.0",
    "@angular/core": "^20.0.0",
    "@angular/forms": "^20.0.0",
    "@angular/platform-browser": "^20.0.0",
    "@angular/platform-browser-dynamic": "^20.0.0",
    "@angular/router": "^20.0.0",
    "rxjs": "~7.8.1",
    "tslib": "^2.6.3",
    "zone.js": "~0.15.0"
  },
  "devDependencies": {
    "@angular/build": "^20.0.0",
    "@angular/cli": "^20.0.0",
    "@angular/compiler-cli": "^20.0.0",
    "typescript": "~5.8.2"
  }
}
```

**angular.json:**
```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "project-name": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": "dist/project-name",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "assets": [{ "glob": "**/*", "input": "public" }],
            "styles": ["src/styles.css"],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },
                { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": { "buildTarget": "project-name:build:production" },
            "development": { "buildTarget": "project-name:build:development" }
          },
          "defaultConfiguration": "development"
        }
      }
    }
  }
}
```

**tsconfig.json:**
```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "sourceMap": true,
    "declaration": false,
    "downlevelIteration": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022", "dom"],
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "useDefineForClassFields": false
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

**tsconfig.app.json:**
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "outDir": "./out-tsc/app" },
  "files": ["src/main.ts"],
  "include": ["src/**/*.d.ts"]
}
```

**src/index.html:** `<!doctype html>`, `<html lang="en">`, charset/viewport meta, `<app-root></app-root>` in body

**src/main.ts:** `bootstrapApplication(AppComponent, appConfig)` from `@angular/platform-browser`

**src/styles.css:** Empty global stylesheet

**src/app/app.config.ts:** `ApplicationConfig` with `provideRouter(routes)` and `provideZoneChangeDetection({ eventCoalescing: true })`

**src/app/app.routes.ts:** Empty `Routes` array export

**src/app/app.component.ts:** Standalone component, selector `app-root`, templateUrl/styleUrl, imports `RouterOutlet`

**src/app/app.component.html:** `<h1>Welcome to [Project Name]</h1><p>Your minimal Angular app is ready.</p><router-outlet />`

**src/app/app.component.css:** Empty component stylesheet
