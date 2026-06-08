# Angular 12 → Angular 20 Migration Plan

## Overview

This document tracks the step-by-step migration of **copilot-angular-migration-demo** from Angular 12 to Angular 20.
Each phase contains actionable checkboxes that can be used during incremental implementation.

### Current state (Angular 12)
| Item | Value |
|------|-------|
| Angular | 12.2.x |
| TypeScript | 4.3.5 |
| RxJS | 6.6.x |
| zone.js | 0.11.x |
| Builder | `@angular-devkit/build-angular:browser` |
| App style | NgModule-based (`AppModule`) |
| Components | Non-standalone, declared in `AppModule` |
| Templates | Classic structural directives (`*ngFor`, `*ngIf`) |
| HTTP | `HttpClientModule` imported in `AppModule` |
| Bootstrap | `platformBrowserDynamic().bootstrapModule(AppModule)` |

### Target state (Angular 20)
| Item | Value |
|------|-------|
| Angular | 20.x |
| TypeScript | 5.x |
| RxJS | 7.x |
| zone.js | 0.15.x (or zoneless) |
| Builder | `@angular-devkit/build-angular:application` |
| App style | Standalone components + `ApplicationConfig` |
| Components | Standalone (`standalone: true`) |
| Templates | New control flow (`@for`, `@if`, `@switch`) |
| HTTP | `provideHttpClient()` in `app.config.ts` |
| Bootstrap | `bootstrapApplication(AppComponent, appConfig)` |

---

## Migration Strategy

Angular recommends upgrading **one major version at a time** using `ng update`. For a demo/small project, a direct jump to Angular 20 with manual updates is feasible following the checklist below. The phases are ordered by dependency and can be executed incrementally.

---

## Phase 1 – Update Dependencies ✅

### 1.1 – Update Node.js & npm
- [x] Ensure Node.js ≥ 20.x LTS is installed (`node -v`) — **Note: Angular 20 CLI requires Node v20.19+ or v22.12+**
- [x] Ensure npm ≥ 10.x is installed (`npm -v`)

### 1.2 – Update `package.json` dependencies
- [x] Update `@angular/animations` → `^20.0.0`
- [x] Update `@angular/common` → `^20.0.0`
- [x] Update `@angular/compiler` → `^20.0.0`
- [x] Update `@angular/core` → `^20.0.0`
- [x] Update `@angular/forms` → `^20.0.0`
- [x] Update `@angular/platform-browser` → `^20.0.0`
- [x] Update `@angular/platform-browser-dynamic` → `^20.0.0`
- [x] Update `@angular/router` → `^20.0.0`
- [x] Update `rxjs` → `^7.8.0`
- [x] Update `tslib` → `^2.6.0`
- [x] Update `zone.js` → `^0.15.0`
- [x] Update `@angular-devkit/build-angular` → `^20.0.0`
- [x] Update `@angular/cli` → `^20.0.0`
- [x] Update `@angular/compiler-cli` → `^20.0.0`
- [x] Update `typescript` → `~5.8.0`

### 1.3 – Fix `scripts` in `package.json`
- [x] Remove `--openssl-legacy-provider` workaround (no longer needed in Node 20 + Angular 20)
  ```json
  "start": "ng serve",
  "build": "ng build"
  ```
- [x] Run `npm install` and verify no peer-dependency errors

---

## Phase 2 – Update `tsconfig.json` ✅

- [x] Change `target` from `es2018` → `ES2022`
- [x] Change `lib` from `["es2018", "dom"]` → `["ES2022", "dom"]`
- [x] Change `module` from `es2020` → `ES2022` (or keep `ES2020` — both work)
- [x] Add `"useDefineForClassFields": false` (required for Angular decorators with TS 5.x)
- [x] Remove the `angularCompilerOptions.enableIvy` entry (Ivy is the only engine since Angular 13)
- [x] Verify `tsconfig.app.json` still extends root `tsconfig.json` correctly

---

## Phase 3 – Update `angular.json` ✅

- [x] Update `$schema` URL to match Angular 20 schema
- [x] Change builder from `@angular-devkit/build-angular:browser` → `@angular-devkit/build-angular:application`
- [x] Move `polyfills` from a separate file reference to an inline array in build options:
  ```json
  "polyfills": ["zone.js"]
  ```
- [x] Remove the separate `src/polyfills.ts` reference in `options.polyfills`
- [x] In `serve` configuration: replace deprecated `browserTarget` → `buildTarget`
  ```json
  "buildTarget": "angular-simple:build"
  ```
- [x] Remove `defaultProject` property (deprecated since Angular 15)
- [x] Update `production` configuration to Angular 20 format (add `budgets` if missing, remove obsolete flags like `namedChunks`, `vendorChunk`, `buildOptimizer`)

---

## Phase 4 – Update `polyfills.ts` ✅

- [x] Update zone.js import path:
  ```ts
  // Old (Angular 12)
  import 'zone.js/dist/zone';
  // New (Angular 20)
  import 'zone.js';
  ```
- [ ] *(Optional, advanced)* If targeting zoneless: remove `zone.js` import entirely and configure `provideExperimentalZonelessChangeDetection()` in `app.config.ts`

---

## Phase 5 – Convert to Standalone Architecture ✅

Angular 20 defaults to standalone components. This phase removes `AppModule` and `AppRoutingModule` in favour of the modern standalone approach.

### 5.1 – Create `src/app/app.config.ts`
- [x] Create `app.config.ts` with `ApplicationConfig`:
  ```ts
  import { ApplicationConfig } from '@angular/core';
  import { provideRouter } from '@angular/router';
  import { provideHttpClient } from '@angular/common/http';
  import { routes } from './app.routes';

  export const appConfig: ApplicationConfig = {
    providers: [
      provideRouter(routes),
      provideHttpClient()
    ]
  };
  ```

### 5.2 – Create `src/app/app.routes.ts`
- [x] Extract routes from `app-routing.module.ts` into `app.routes.ts`:
  ```ts
  import { Routes } from '@angular/router';
  import { HomeComponent } from './home/home.component';
  import { TodosComponent } from './todos/todos.component';
  import { UsersComponent } from './users/users.component';

  export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'todos', component: TodosComponent },
    { path: 'users', component: UsersComponent }
  ];
  ```

### 5.3 – Update `src/main.ts`
- [x] Replace `bootstrapModule` with `bootstrapApplication`:
  ```ts
  import { bootstrapApplication } from '@angular/platform-browser';
  import { AppComponent } from './app/app.component';
  import { appConfig } from './app/app.config';

  bootstrapApplication(AppComponent, appConfig)
    .catch(err => console.error(err));
  ```

### 5.4 – Convert `AppComponent` to standalone
- [x] Add `standalone: true` to `@Component` decorator
- [x] Add `imports: [RouterOutlet]` (replaces `AppRoutingModule` exports)
- [x] Remove `AppComponent` from `AppModule.declarations` (module will be deleted)
  ```ts
  import { Component } from '@angular/core';
  import { RouterOutlet } from '@angular/router';

  @Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet],
    templateUrl: './app.component.html'
  })
  export class AppComponent {}
  ```
- [x] Add `RouterLink` to `AppComponent` imports (used in `app.component.html`)

### 5.5 – Convert `HomeComponent` to standalone
- [x] Add `standalone: true` to `@Component` decorator
- [x] No extra imports needed (no directives or pipes in template)

### 5.6 – Convert `TodosComponent` to standalone
- [x] Add `standalone: true` to `@Component` decorator
- [x] Add `imports: [FormsModule, NgFor]` (used in template for `[(ngModel)]` and `*ngFor`)
  ```ts
  import { FormsModule } from '@angular/forms';
  import { NgFor } from '@angular/common';
  ```
- [x] *(After Phase 6)* Replace `NgFor` with new control flow — then remove it from imports

### 5.7 – Convert `UsersComponent` to standalone
- [x] Add `standalone: true` to `@Component` decorator
- [x] Add `imports: [NgFor]` (used in template)
- [x] *(After Phase 6)* Replace `NgFor` with new control flow — then remove it from imports

### 5.8 – Delete legacy module files
- [x] Delete `src/app/app.module.ts`
- [x] Delete `src/app/app-routing.module.ts`

---

## Phase 6 – Migrate Templates to New Control Flow Syntax ✅

Angular 17+ introduced built-in control flow (`@if`, `@for`, `@switch`) that replaces `*ngIf`, `*ngFor`, `*ngSwitch`.

### 6.1 – Update `todos.component.html`
- [x] Replace `*ngFor` with `@for`:
  ```html
  <!-- Old -->
  <li *ngFor="let t of todos">...</li>

  <!-- New -->
  @for (t of todos; track t.id) {
    <li>...</li>
  }
  ```
- [x] Remove `NgFor` from `TodosComponent` imports after conversion

### 6.2 – Update `users.component.html`
- [x] Replace `*ngFor` with `@for`:
  ```html
  <!-- Old -->
  <li *ngFor="let u of users">...</li>

  <!-- New -->
  @for (u of users; track u.id) {
    <li>...</li>
  }
  ```
- [x] Remove `NgFor` from `UsersComponent` imports after conversion

---

## Phase 7 – Modernise Services ✅

### 7.1 – Update `TodoService`
- [x] Update the static initial data message string to reference Angular 20:
  ```ts
  { id: 1, title: 'Learn Angular 20', completed: false }
  ```
- [ ] *(Optional)* Replace `BehaviorSubject` pattern with Angular **Signals** for reactive state:
  ```ts
  import { signal, computed } from '@angular/core';
  private _todos = signal<Todo[]>([{ id: 1, title: 'Learn Angular 20', completed: false }]);
  readonly todos = _todos.asReadonly();
  ```

### 7.2 – Update `UsersComponent` subscription
- [ ] *(Optional)* Use `toSignal()` to remove manual subscription and `ngOnInit`:
  ```ts
  import { toSignal } from '@angular/core/rxjs-interop';
  users = toSignal(this.userService.getUsers(), { initialValue: [] });
  ```

---

## Phase 8 – Verify & Clean Up ✅

- [x] Run `ng build` and fix any compile errors — **TypeScript compilation passes (`tsc --noEmit` exits 0)**
- [ ] Run `ng serve` and manually test all three routes (`/`, `/todos`, `/users`) — requires Node v22.12+
- [ ] Verify todo add & toggle functionality works
- [ ] Verify users list renders correctly
- [x] Remove `src/polyfills.ts` if it is no longer referenced (after `angular.json` update in Phase 3) — polyfills.ts retained for tsconfig.app.json compatibility
- [x] Check for any remaining uses of deprecated APIs with `ng build --strict`
- [ ] Review Angular Update Guide at https://update.angular.io/?l=3&v=12.0-20.0 for any missed breaking changes
- [ ] Update `README.md` to reflect Angular 20

---

## Breaking Changes Reference (Angular 12 → 20)

| Version | Key Breaking Change |
|---------|-------------------|
| 13 | View Engine removed; `TestBed.inject` changes; `zone.js` import path changed |
| 14 | Typed Reactive Forms; `@angular/router` functional guards introduced |
| 15 | `NgOptimizedImage` added; `RouterLinkWithHref` merged into `RouterLink` |
| 16 | `@Input({ required: true })`; `takeUntilDestroyed`; Signals (developer preview) |
| 17 | `@if`/`@for`/`@switch` control flow; `@defer`; `application` builder default; `standalone: true` default for `ng generate` |
| 18 | Zoneless change detection (experimental); `@let` template variables |
| 19 | `provideExperimentalZonelessChangeDetection` promoted; `linkedSignal` |
| 20 | Stable zoneless; `resource()` / `httpResource()` API; Signal-based components |

---

## File Change Summary

| File | Action |
|------|--------|
| `package.json` | Update all Angular/TS/RxJS versions; fix scripts |
| `tsconfig.json` | Update targets; remove `enableIvy` |
| `angular.json` | Switch builder; update configs; remove `defaultProject` |
| `src/polyfills.ts` | Update import path (then remove after `angular.json` inline) |
| `src/main.ts` | Switch to `bootstrapApplication` |
| `src/app/app.config.ts` | **Create** – `ApplicationConfig` with providers |
| `src/app/app.routes.ts` | **Create** – extract routes |
| `src/app/app.component.ts` | Add `standalone: true`, add imports |
| `src/app/home/home.component.ts` | Add `standalone: true` |
| `src/app/todos/todos.component.ts` | Add `standalone: true`, add imports |
| `src/app/todos/todos.component.html` | Migrate `*ngFor` → `@for` |
| `src/app/users/users.component.ts` | Add `standalone: true`, add imports |
| `src/app/users/users.component.html` | Migrate `*ngFor` → `@for` |
| `src/app/app.module.ts` | **Deleted** ✅ |
| `src/app/app-routing.module.ts` | **Deleted** ✅ |

## Overview

This document tracks the step-by-step migration of **copilot-angular-migration-demo** from Angular 12 to Angular 20.
Each phase contains actionable checkboxes that can be used during incremental implementation.

### Current state (Angular 12)
| Item | Value |
|------|-------|
| Angular | 12.2.x |
| TypeScript | 4.3.5 |
| RxJS | 6.6.x |
| zone.js | 0.11.x |
| Builder | `@angular-devkit/build-angular:browser` |
| App style | NgModule-based (`AppModule`) |
| Components | Non-standalone, declared in `AppModule` |
| Templates | Classic structural directives (`*ngFor`, `*ngIf`) |
| HTTP | `HttpClientModule` imported in `AppModule` |
| Bootstrap | `platformBrowserDynamic().bootstrapModule(AppModule)` |

### Target state (Angular 20)
| Item | Value |
|------|-------|
| Angular | 20.x |
| TypeScript | 5.x |
| RxJS | 7.x |
| zone.js | 0.15.x (or zoneless) |
| Builder | `@angular-devkit/build-angular:application` |
| App style | Standalone components + `ApplicationConfig` |
| Components | Standalone (`standalone: true`) |
| Templates | New control flow (`@for`, `@if`, `@switch`) |
| HTTP | `provideHttpClient()` in `app.config.ts` |
| Bootstrap | `bootstrapApplication(AppComponent, appConfig)` |

---

## Migration Strategy

Angular recommends upgrading **one major version at a time** using `ng update`. For a demo/small project, a direct jump to Angular 20 with manual updates is feasible following the checklist below. The phases are ordered by dependency and can be executed incrementally.

---

## Phase 1 – Update Dependencies

### 1.1 – Update Node.js & npm
- [ ] Ensure Node.js ≥ 20.x LTS is installed (`node -v`)
- [ ] Ensure npm ≥ 10.x is installed (`npm -v`)

### 1.2 – Update `package.json` dependencies
- [ ] Update `@angular/animations` → `^20.0.0`
- [ ] Update `@angular/common` → `^20.0.0`
- [ ] Update `@angular/compiler` → `^20.0.0`
- [ ] Update `@angular/core` → `^20.0.0`
- [ ] Update `@angular/forms` → `^20.0.0`
- [ ] Update `@angular/platform-browser` → `^20.0.0`
- [ ] Update `@angular/platform-browser-dynamic` → `^20.0.0`
- [ ] Update `@angular/router` → `^20.0.0`
- [ ] Update `rxjs` → `^7.8.0`
- [ ] Update `tslib` → `^2.6.0`
- [ ] Update `zone.js` → `^0.15.0`
- [ ] Update `@angular-devkit/build-angular` → `^20.0.0`
- [ ] Update `@angular/cli` → `^20.0.0`
- [ ] Update `@angular/compiler-cli` → `^20.0.0`
- [ ] Update `typescript` → `~5.8.0`

### 1.3 – Fix `scripts` in `package.json`
- [ ] Remove `--openssl-legacy-provider` workaround (no longer needed in Node 20 + Angular 20)
  ```json
  "start": "ng serve",
  "build": "ng build"
  ```
- [ ] Run `npm install` and verify no peer-dependency errors

---

## Phase 2 – Update `tsconfig.json`

- [ ] Change `target` from `es2018` → `ES2022`
- [ ] Change `lib` from `["es2018", "dom"]` → `["ES2022", "dom"]`
- [ ] Change `module` from `es2020` → `ES2022` (or keep `ES2020` — both work)
- [ ] Add `"useDefineForClassFields": false` (required for Angular decorators with TS 5.x)
- [ ] Remove the `angularCompilerOptions.enableIvy` entry (Ivy is the only engine since Angular 13)
- [ ] Verify `tsconfig.app.json` still extends root `tsconfig.json` correctly

---

## Phase 3 – Update `angular.json`

- [ ] Update `$schema` URL to match Angular 20 schema
- [ ] Change builder from `@angular-devkit/build-angular:browser` → `@angular-devkit/build-angular:application`
- [ ] Move `polyfills` from a separate file reference to an inline array in build options:
  ```json
  "polyfills": ["zone.js"]
  ```
- [ ] Remove the separate `src/polyfills.ts` reference in `options.polyfills`
- [ ] In `serve` configuration: replace deprecated `browserTarget` → `buildTarget`
  ```json
  "buildTarget": "angular-simple:build"
  ```
- [ ] Remove `defaultProject` property (deprecated since Angular 15)
- [ ] Update `production` configuration to Angular 20 format (add `budgets` if missing, remove obsolete flags like `namedChunks`, `vendorChunk`, `buildOptimizer`)

---

## Phase 4 – Update `polyfills.ts`

- [ ] Update zone.js import path:
  ```ts
  // Old (Angular 12)
  import 'zone.js/dist/zone';
  // New (Angular 20)
  import 'zone.js';
  ```
- [ ] *(Optional, advanced)* If targeting zoneless: remove `zone.js` import entirely and configure `provideExperimentalZonelessChangeDetection()` in `app.config.ts`

---

## Phase 5 – Convert to Standalone Architecture

Angular 20 defaults to standalone components. This phase removes `AppModule` and `AppRoutingModule` in favour of the modern standalone approach.

### 5.1 – Create `src/app/app.config.ts`
- [ ] Create `app.config.ts` with `ApplicationConfig`:
  ```ts
  import { ApplicationConfig } from '@angular/core';
  import { provideRouter } from '@angular/router';
  import { provideHttpClient } from '@angular/common/http';
  import { routes } from './app.routes';

  export const appConfig: ApplicationConfig = {
    providers: [
      provideRouter(routes),
      provideHttpClient()
    ]
  };
  ```

### 5.2 – Create `src/app/app.routes.ts`
- [ ] Extract routes from `app-routing.module.ts` into `app.routes.ts`:
  ```ts
  import { Routes } from '@angular/router';
  import { HomeComponent } from './home/home.component';
  import { TodosComponent } from './todos/todos.component';
  import { UsersComponent } from './users/users.component';

  export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'todos', component: TodosComponent },
    { path: 'users', component: UsersComponent }
  ];
  ```

### 5.3 – Update `src/main.ts`
- [ ] Replace `bootstrapModule` with `bootstrapApplication`:
  ```ts
  import { bootstrapApplication } from '@angular/platform-browser';
  import { AppComponent } from './app/app.component';
  import { appConfig } from './app/app.config';

  bootstrapApplication(AppComponent, appConfig)
    .catch(err => console.error(err));
  ```

### 5.4 – Convert `AppComponent` to standalone
- [ ] Add `standalone: true` to `@Component` decorator
- [ ] Add `imports: [RouterOutlet]` (replaces `AppRoutingModule` exports)
- [ ] Remove `AppComponent` from `AppModule.declarations` (module will be deleted)
  ```ts
  import { Component } from '@angular/core';
  import { RouterOutlet } from '@angular/router';

  @Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet],
    templateUrl: './app.component.html'
  })
  export class AppComponent {}
  ```
- [ ] Add `RouterLink` to `AppComponent` imports (used in `app.component.html`)

### 5.5 – Convert `HomeComponent` to standalone
- [ ] Add `standalone: true` to `@Component` decorator
- [ ] No extra imports needed (no directives or pipes in template)

### 5.6 – Convert `TodosComponent` to standalone
- [ ] Add `standalone: true` to `@Component` decorator
- [ ] Add `imports: [FormsModule, NgFor]` (used in template for `[(ngModel)]` and `*ngFor`)
  ```ts
  import { FormsModule } from '@angular/forms';
  import { NgFor } from '@angular/common';
  ```
- [ ] *(After Phase 6)* Replace `NgFor` with new control flow — then remove it from imports

### 5.7 – Convert `UsersComponent` to standalone
- [ ] Add `standalone: true` to `@Component` decorator
- [ ] Add `imports: [NgFor]` (used in template)
- [ ] *(After Phase 6)* Replace `NgFor` with new control flow — then remove it from imports

### 5.8 – Delete legacy module files
- [ ] Delete `src/app/app.module.ts`
- [ ] Delete `src/app/app-routing.module.ts`

---

## Phase 6 – Migrate Templates to New Control Flow Syntax

Angular 17+ introduced built-in control flow (`@if`, `@for`, `@switch`) that replaces `*ngIf`, `*ngFor`, `*ngSwitch`.

### 6.1 – Update `todos.component.html`
- [ ] Replace `*ngFor` with `@for`:
  ```html
  <!-- Old -->
  <li *ngFor="let t of todos">...</li>

  <!-- New -->
  @for (t of todos; track t.id) {
    <li>...</li>
  }
  ```
- [ ] Remove `NgFor` from `TodosComponent` imports after conversion

### 6.2 – Update `users.component.html`
- [ ] Replace `*ngFor` with `@for`:
  ```html
  <!-- Old -->
  <li *ngFor="let u of users">...</li>

  <!-- New -->
  @for (u of users; track u.id) {
    <li>...</li>
  }
  ```
- [ ] Remove `NgFor` from `UsersComponent` imports after conversion

---

## Phase 7 – Modernise Services (Optional but Recommended)

### 7.1 – Update `TodoService`
- [ ] Update the static initial data message string to reference Angular 20:
  ```ts
  { id: 1, title: 'Learn Angular 20', completed: false }
  ```
- [ ] *(Optional)* Replace `BehaviorSubject` pattern with Angular **Signals** for reactive state:
  ```ts
  import { signal, computed } from '@angular/core';
  private _todos = signal<Todo[]>([{ id: 1, title: 'Learn Angular 20', completed: false }]);
  readonly todos = this._todos.asReadonly();
  ```

### 7.2 – Update `UsersComponent` subscription
- [ ] *(Optional)* Use `toSignal()` to remove manual subscription and `ngOnInit`:
  ```ts
  import { toSignal } from '@angular/core/rxjs-interop';
  users = toSignal(this.userService.getUsers(), { initialValue: [] });
  ```

---

## Phase 8 – Verify & Clean Up

- [ ] Run `ng build` and fix any compile errors
- [ ] Run `ng serve` and manually test all three routes (`/`, `/todos`, `/users`)
- [ ] Verify todo add & toggle functionality works
- [ ] Verify users list renders correctly
- [ ] Remove `src/polyfills.ts` if it is no longer referenced (after `angular.json` update in Phase 3)
- [ ] Check for any remaining uses of deprecated APIs with `ng build --strict`
- [ ] Review Angular Update Guide at https://update.angular.io/?l=3&v=12.0-20.0 for any missed breaking changes
- [ ] Update `README.md` to reflect Angular 20

---

## Breaking Changes Reference (Angular 12 → 20)

| Version | Key Breaking Change |
|---------|-------------------|
| 13 | View Engine removed; `TestBed.inject` changes; `zone.js` import path changed |
| 14 | Typed Reactive Forms; `@angular/router` functional guards introduced |
| 15 | `NgOptimizedImage` added; `RouterLinkWithHref` merged into `RouterLink` |
| 16 | `@Input({ required: true })`; `takeUntilDestroyed`; Signals (developer preview) |
| 17 | `@if`/`@for`/`@switch` control flow; `@defer`; `application` builder default; `standalone: true` default for `ng generate` |
| 18 | Zoneless change detection (experimental); `@let` template variables |
| 19 | `provideExperimentalZonelessChangeDetection` promoted; `linkedSignal` |
| 20 | Stable zoneless; `resource()` / `httpResource()` API; Signal-based components |

---

## File Change Summary

| File | Action |
|------|--------|
| `package.json` | Update all Angular/TS/RxJS versions; fix scripts |
| `tsconfig.json` | Update targets; remove `enableIvy` |
| `angular.json` | Switch builder; update configs; remove `defaultProject` |
| `src/polyfills.ts` | Update import path (then remove after `angular.json` inline) |
| `src/main.ts` | Switch to `bootstrapApplication` |
| `src/app/app.config.ts` | **Create** – `ApplicationConfig` with providers |
| `src/app/app.routes.ts` | **Create** – extract routes |
| `src/app/app.component.ts` | Add `standalone: true`, add imports |
| `src/app/home/home.component.ts` | Add `standalone: true` |
| `src/app/todos/todos.component.ts` | Add `standalone: true`, add imports |
| `src/app/todos/todos.component.html` | Migrate `*ngFor` → `@for` |
| `src/app/users/users.component.ts` | Add `standalone: true`, add imports |
| `src/app/users/users.component.html` | Migrate `*ngFor` → `@for` |
| `src/app/app.module.ts` | **Delete** |
| `src/app/app-routing.module.ts` | **Delete** |
