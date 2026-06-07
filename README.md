# Angular Simple Demo

A small Angular 12 demo app for learning, migration testing, and quick UI experiments.

## What is in this app?

- Angular 12 application shell
- Basic routing between Home, Todos, and Users
- Simple starter components and services
- A polished starter stylesheet

## Prerequisites

- Node.js 14/16/18 (the included scripts use the OpenSSL legacy provider for compatibility with the Angular 12 toolchain)
- npm

## Install dependencies

```bash
npm install
```

## Run the app locally

```bash
npm start
```

Then open:

```text
http://localhost:4200/
```

## Build for production

```bash
npm run build
```

The build output will be written to the `dist/` folder.

## Project structure

- `src/` - application source code
- `src/app/` - components, services, routing, and models
- `angular.json` - Angular CLI project configuration
- `package.json` - scripts and dependencies
