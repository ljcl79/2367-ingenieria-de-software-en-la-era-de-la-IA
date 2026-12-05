# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estructura

Monorepo de pnpm workspaces (`apps/*`) con dos apps independientes:

- `apps/frontend`: React 19 + TypeScript + Vite 8
- `apps/backend`: NestJS 12

No hay paquetes compartidos ni configuración común de TypeScript o lint: cada app tiene la suya. El frontend todavía no llama al backend (no hay proxy en Vite ni CORS en Nest).

## Comandos

Se ejecutan desde la raíz. Usa siempre `pnpm`; el único lockfile es el de la raíz.

```bash
pnpm install
pnpm dev                 # frontend (:5173) y backend (:3000, configurable con PORT) en paralelo
pnpm build               # ambas apps
pnpm lint                # oxlint en ambas apps
pnpm test                # frontend y unitarias del backend
pnpm test:e2e            # e2e del backend
pnpm backend:format      # Prettier (solo el backend lo tiene)

pnpm frontend:dev        # o backend:dev, para levantar una sola app
pnpm backend:prod        # requiere pnpm backend:build antes

# Un solo archivo de test, o un solo caso (rutas relativas a la app)
pnpm frontend:test src/components/organisms/LoginForm.test.tsx
pnpm frontend:test src/components/organisms/LoginForm.test.tsx -t "no envía"
pnpm backend:test src/app.controller.spec.ts
pnpm backend:test src/app.controller.spec.ts -t "Hello World"
pnpm backend:test:e2e test/app.e2e-spec.ts

# Añadir una dependencia a una app
pnpm --filter backend add <paquete>
```

La verificación de tipos del frontend ocurre en `pnpm frontend:build` (`tsc -b`).

Los atajos de la raíz están en `package.json`; al añadir un script a una app, añade también su atajo `frontend:*` o `backend:*`.

## Frontend

- **Atomic design:** los componentes viven en `src/components/{atoms,molecules,organisms,templates}` y las páginas en `src/pages`. Un componente solo importa de niveles inferiores (una molécula usa átomos, nunca organismos). La obtención de datos va en las páginas, no en átomos ni moléculas.
- **Tailwind:** los estilos se escriben con clases de utilidad de Tailwind. No añadas archivos CSS por componente; el CSS global se limita a la entrada de Tailwind y sus tokens de tema.
- **Pruebas:** todo componente nuevo o modificado necesita un test que cubra su funcionalidad principal, junto al componente (`Button.tsx` y `Button.test.tsx`), con Vitest y React Testing Library. Prueba el comportamiento visible para el usuario, no detalles de implementación ni clases CSS.

- **Rutas:** react-router en `src/App.tsx`. Existe `/login`; `/register` y `/forgot-password` están enlazadas pero aún no tienen página.
- **Autenticación:** las páginas comparten `templates/AuthLayout` (banner por prop). Los formularios usan las moléculas `FormField` y `PasswordField`. El login solo valida campos; no llama al backend.
- **Tema:** los tokens de color y fuente están en `@theme`, en `src/index.css`. Las imágenes se sirven desde `public/`.
- **Pruebas:** Vitest con jsdom y `globals: true`, configurado en `vite.config.ts`.

## Backend

Lee `apps/backend/AGENTS.md` antes de trabajar en el backend: NestJS 12 es probablemente más nuevo que lo que conoces. Indica la documentación (https://docs.nestjs.com/llms.txt) y los paquetes oficiales a revisar antes de añadir otra librería.

- El proyecto es ESM: los imports relativos terminan en `.js` y no existe `__dirname` (usa `import.meta.dirname`).
- Las pruebas usan Vitest con `globals: true`: los mocks son `vi.fn()`, no `jest.fn()`. Las unitarias van junto al código (`*.spec.ts`) y las e2e en `test/` (`*.e2e-spec.ts`).
- `src/app.module.ts` es el módulo raíz. `AppController` y `AppService` son ejemplos del generador.
- El lint usa reglas con información de tipos; una promesa sin manejar (`no-floating-promises`) es error.

## API REST (backend)

- Los recursos son sustantivos en plural, sin verbos en la ruta: `GET /users/:id`, no `/getUser`. Anida solo para expresar pertenencia (`/users/:id/projects`).
- El método HTTP define la acción: `GET` lee sin efectos secundarios, `POST` crea, `PUT` reemplaza, `PATCH` modifica parcialmente, `DELETE` elimina. `GET`, `PUT` y `DELETE` son idempotentes.
- Códigos de estado según el resultado: `200`, `201` con cabecera `Location` al crear, `204` sin cuerpo, `400`, `401`, `403`, `404`, `409`, `422`, `500`. Nunca devuelvas un error con `200`.
- Sin estado: cada petición lleva todo lo necesario, incluida la autenticación; no hay sesiones en memoria del servidor.
- Respuestas en JSON con un formato de error uniforme. Valida toda entrada y no expongas entidades internas: usa DTOs o esquemas.
- Las colecciones admiten paginación; filtros y orden van como query params.
- Indica la cacheabilidad con cabeceras HTTP cuando aplique.

## Git

Ambas apps comparten un repositorio y usan [Conventional Commits](https://www.conventionalcommits.org/): `<tipo>(<ámbito>): <descripción>`.

- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Ámbito: `frontend` o `backend`; omítelo si el cambio es de la raíz o del workspace.
- Cambios incompatibles: `!` tras el ámbito y un pie `BREAKING CHANGE:`.

Ejemplo: `feat(backend): add users resource`

## Entorno

El CLI de Nest pide Node `^22.22.3 || ^24.15.0 || >=26.0.0`. Con versiones anteriores `pnpm install` avisa de `engines`.
