# ⚙️ Configuration Recommandée

## 📦 Package.json Dependencies

**Dépendances minimales requises:**

```json
{
  "name": "pfe-front",
  "version": "1.0.0",
  "dependencies": {
    "@angular/animations": "^17.0.0",
    "@angular/common": "^17.0.0",
    "@angular/compiler": "^17.0.0",
    "@angular/core": "^17.0.0",
    "@angular/forms": "^17.0.0",
    "@angular/material": "^17.0.0",
    "@angular/platform-browser": "^17.0.0",
    "@angular/platform-browser-dynamic": "^17.0.0",
    "@angular/router": "^17.0.0",
    "@angular/cdk": "^17.0.0",
    "ngx-toastr": "^18.0.0",
    "rxjs": "^7.8.0",
    "tslib": "^2.5.0",
    "zone.js": "^0.14.0"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^17.0.0",
    "@angular/cli": "^17.0.0",
    "@angular/compiler-cli": "^17.0.0",
    "@types/jasmine": "~5.1.0",
    "jasmine-core": "~5.1.0",
    "karma": "~6.4.0",
    "karma-chrome-launcher": "~3.2.0",
    "karma-coverage": "~2.2.0",
    "karma-jasmine": "~5.1.0",
    "karma-jasmine-html-reporter": "~2.1.0",
    "typescript": "~5.2.0"
  }
}
```

## 🎨 Angular.json - Material Theme

**Fichier: `angular.json`**

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "pfe-front": {
      "projectType": "application",
      "schematics": {
        "@schematics/angular:component": {
          "style": "css"
        }
      },
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:browser",
          "options": {
            "outputPath": "dist/pfe-front",
            "index": "src/index.html",
            "main": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [
              "src/favicon.ico",
              "src/assets"
            ],
            "styles": [
              "node_modules/@angular/material/prebuilt-themes/indigo-pink.css",
              "src/styles.css",
              "src/theme.css"
            ],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "bundle",
                  "maximumWarningSize": "2mb",
                  "maximumErrorSize": "5mb"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarningSize": "6kb",
                  "maximumErrorSize": "10kb"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "buildOptimizer": false,
              "optimization": false,
              "vendorChunk": true,
              "extractLicenses": false,
              "sourceMap": true,
              "namedChunks": true
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}
```

## 🌍 App Configuration

**Fichier: `src/app/app.config.ts`**

```typescript
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
    provideToastr({
      timeOut: 4000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
      progressAnimation: 'increasing',
      easeTime: 300,
      easing: 'ease-in-out'
    })
  ]
};
```

## 🎯 App Routes

**Fichier: `src/app/app.routes.ts` (extrait pertinent)**

```typescript
import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'formateur',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['formateur', 'admin'] },
    children: [
      {
        path: 'formations',
        component: FormateurFormationsComponent
        // Ici sera utilisé le composant SendCertificateComponent via dialog
      },
      {
        path: 'participants',
        component: FormateurParticipantsComponent
      },
      {
        path: 'support-cours',
        component: SupportCoursComponent
      }
    ]
  }
];
```

## 🔐 Interceptor Authentication

**Fichier: `src/app/interceptors/auth.interceptor.ts`**

```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token && !req.url.includes('login') && !req.url.includes('signup')) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
```

## 🌈 Global Styles

**Fichier: `src/styles.css`**

```css
/* Global Styles */

html, body {
  height: 100%;
  margin: 0;
  padding: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f7fa;
  color: #2d3748;
}

/* Material Overrides */
.mdc-dialog {
  --mdc-dialog-container-shape: 12px;
}

.mdc-button {
  --mdc-button-disabled-label-text-opacity: 0.5;
}

/* Toastr Customization */
.toast-bottom-right {
  bottom: 20px;
  right: 20px;
}

.ngx-toastr {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  backdrop-filter: blur(10px);
}

/* Scrollbar Styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Animations */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-in {
  animation: slideIn 0.3s ease-out;
}

/* Accessibility */
a:focus,
button:focus,
input:focus {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Print Styles */
@media print {
  body {
    background: white;
  }
  
  .no-print {
    display: none !important;
  }
}
```

## 🎨 Theme Customization

**Fichier: `src/theme.css`**

```css
/* Custom Material Theme */

/* Color Palette */
:root {
  --primary-color: #667eea;
  --primary-dark: #764ba2;
  --primary-light: #7b9ff9;
  
  --accent-color: #f093fb;
  --accent-light: #f5a9ff;
  
  --success-color: #48bb78;
  --warning-color: #ed8936;
  --error-color: #f56565;
  --info-color: #4299e1;
  
  --text-primary: #2d3748;
  --text-secondary: #718096;
  --text-disabled: #cbd5e0;
  
  --bg-light: #f7fafc;
  --bg-lighter: #edf2f7;
  --border-color: #e2e8f0;
}

/* Dark Mode (optionnel) */
@media (prefers-color-scheme: dark) {
  :root {
    --primary-color: #7b9ff9;
    --text-primary: #e2e8f0;
    --text-secondary: #cbd5e0;
    --bg-light: #2d3748;
  }
}

/* Material Theme Extensions */
.mat-mdc-dialog-container {
  --mdc-theme-surface: white;
  --mdc-theme-on-surface: #2d3748;
}

.mat-mdc-form-field {
  --mdc-theme-primary: #667eea;
}

.mat-mdc-raised-button.mat-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

## 📱 TypeScript Configuration

**Fichier: `tsconfig.json`**

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "baseUrl": "./",
    "outDir": "./dist/out-tsc",
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "sourceMap": true,
    "declaration": false,
    "downlevelIteration": true,
    "experimentalDecorators": true,
    "moduleResolution": "node",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "useDefineForClassFields": false,
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

## 🧪 Test Configuration

**Fichier: `karma.conf.js`**

```javascript
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma')
    ],
    client: {
      jasmine: {
        random: false
      },
      clearContext: false
    },
    jasmineHtmlReporter: {
      suppressAll: true
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/pfe-front'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' },
        { type: 'lcovonly' }
      ]
    },
    reporters: ['progress', 'kjhtml'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['Chrome'],
    singleRun: false,
    restartOnFileChange: true
  });
};
```

## 🔄 Environment Configuration

**Fichier: `src/environments/environment.ts`**

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  
  // Features
  features: {
    certificates: true,
    courseSupport: true,
    passwordRecovery: true
  },
  
  // Material Theme
  theme: 'indigo-pink',
  
  // API Endpoints
  endpoints: {
    certificates: '/certificates',
    support: '/support',
    auth: '/auth'
  }
};
```

**Fichier: `src/environments/environment.prod.ts`**

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.example.com/api',
  
  features: {
    certificates: true,
    courseSupport: true,
    passwordRecovery: true
  },
  
  theme: 'indigo-pink'
};
```

## 📋 Installation Complète

```bash
# 1. Créer le projet Angular
ng new pfe-front
cd pfe-front

# 2. Ajouter Angular Material
ng add @angular/material

# 3. Installer ngx-toastr
npm install ngx-toastr

# 4. Copier les fichiers du composant
# (certificates-send.ts, certificates-send.html, certificates-send.css)

# 5. Mettre à jour formations.ts avec les imports

# 6. Tester
ng serve

# 7. Build pour production
ng build --configuration production
```

## ✅ Verification Checklist

- [ ] `package.json` avec toutes les dépendances
- [ ] `angular.json` avec Material theme
- [ ] `app.config.ts` avec providers
- [ ] `app.routes.ts` avec routes
- [ ] `auth.interceptor.ts` pour tokens
- [ ] `styles.css` global
- [ ] `theme.css` custom
- [ ] `environment.ts` et `environment.prod.ts`
- [ ] `tsconfig.json` avec strict mode
- [ ] `karma.conf.js` pour tests

---

**Note**: Cette configuration est optimisée pour le composant SendCertificateComponent et le projet existant.

**Dernière mise à jour**: 2024-05-21
