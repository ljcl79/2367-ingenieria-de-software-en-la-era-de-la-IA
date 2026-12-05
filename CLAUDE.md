# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estructura

Monorepo de pnpm workspaces (`apps/*`) con dos apps independientes:

- `apps/frontend`: React 19 + TypeScript + Vite 8
- `apps/backend`: NestJS 12

No hay paquetes compartidos ni configuración común de TypeScript o lint: cada app tiene la suya. El frontend llama al backend en `/api`, que Vite reenvía a `:3000` en `dev` y `preview` (por eso Nest no habilita CORS). `VITE_API_URL` cambia la base.

## Comandos

Se ejecutan desde la raíz. Usa siempre `pnpm`; el único lockfile es el de la raíz.

```bash
pnpm install
pnpm dev                 # frontend (:5173) y backend (:3000, configurable con PORT) en paralelo
pnpm build               # ambas apps
pnpm lint                # oxlint en ambas apps
pnpm test                # frontend y unitarias del backend
pnpm test:e2e            # e2e del backend
pnpm frontend:test:a11y  # accesibilidad en navegador (antes, una vez: pnpm --filter frontend exec playwright install chromium)
pnpm backend:format      # Prettier (solo el backend lo tiene)
pnpm backend:db:generate # nueva migración de Drizzle a partir del esquema
pnpm backend:db:seed     # posts de prueba (no hace nada si ya hay posts)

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


Usa siempre axios como libreria de peticiones via http

## Frontend

- **Atomic design:** los componentes viven en `src/components/{atoms,molecules,organisms,templates}` y las páginas en `src/pages`. Un componente solo importa de niveles inferiores (una molécula usa átomos, nunca organismos). La obtención de datos va en las páginas, no en átomos ni moléculas.
- **Tailwind:** los estilos se escriben con clases de utilidad de Tailwind. No añadas archivos CSS por componente; el CSS global se limita a la entrada de Tailwind y sus tokens de tema.
- **Pruebas:** todo componente nuevo o modificado necesita un test que cubra su funcionalidad principal, junto al componente (`Button.tsx` y `Button.test.tsx`), con Vitest y React Testing Library. Prueba el comportamiento visible para el usuario, no detalles de implementación ni clases CSS.

- **Accesibilidad:** el objetivo es WCAG 2.2 nivel AA. En Vitest, `expectNoA11yViolations` (`src/test/axe.ts`) cubre estructura y ARIA; contraste, foco, teclado y reflow se prueban en `e2e/a11y.spec.ts` (Playwright).

- **Rutas:** react-router en `src/App.tsx`. Existen `/` (feed), `/login` y `/register`; `/forgot-password`, `/publish`, `/profile` y `/about` están enlazadas pero aún no tienen página.
- **Feed:** es público. `FeedPage` obtiene los datos y guarda los filtros en la URL; sin sesión, el like lleva a `/login` y los comentarios son de solo lectura. Usa `templates/AppLayout`.
- **Iconos:** los SVG de Figma van en `public/icons/` y se pintan con el átomo `MaskIcon` (toman el color del texto); los trazos propios, en `Icon`.
- **Miniaturas:** `PostThumbnail` muestra un placeholder si el post no tiene imagen o esta no carga.
- **Autenticación:** las páginas comparten `templates/AuthLayout` (banner por prop). Los formularios usan las moléculas `FormField` y `PasswordField`. Login y registro llaman al backend desde las páginas con las funciones de `src/api/` y al terminar van a `/`; las peticiones usan la instancia de axios `http` de `api/client.ts` (no uses `fetch`), que añade el `Bearer` si hay token y convierte los errores en `ApiError`; en los tests se simula con `mockHttp` (`src/test/http.ts`); los formularios solo validan y muestran el estado recibido. El token se guarda en `localStorage` con «Recordarme» y en `sessionStorage` sin él (el registro inicia sesión sin recordar).
- **Tema:** los tokens de color y fuente están en `@theme`, en `src/index.css`. Las imágenes se sirven desde `public/`. Las fuentes se autoalojan con `@fontsource` (importadas en `src/main.tsx`).
- **Imágenes:** los banners tienen variantes `-460.webp` y `-920.webp`; `AuthLayout` recibe la ruta sin sufijo.
- **Lighthouse:** mídelo sobre `pnpm frontend:build` + `pnpm --filter frontend preview`, en incógnito; el servidor de desarrollo falsea el rendimiento.
- **Pruebas:** Vitest con jsdom y `globals: true`, configurado en `vite.config.ts`.

## Backend

Lee `apps/backend/AGENTS.md` antes de trabajar en el backend: NestJS 12 es probablemente más nuevo que lo que conoces. Indica la documentación (https://docs.nestjs.com/llms.txt) y los paquetes oficiales a revisar antes de añadir otra librería.

- El proyecto es ESM: los imports relativos terminan en `.js` y no existe `__dirname` (usa `import.meta.dirname`).
- Las pruebas usan Vitest con `globals: true`: los mocks son `vi.fn()`, no `jest.fn()`. Las unitarias van junto al código (`*.spec.ts`) y las e2e en `test/` (`*.e2e-spec.ts`).
- `src/app.module.ts` es el módulo raíz. `AppController` y `AppService` son ejemplos del generador.
- El lint usa reglas con información de tipos; una promesa sin manejar (`no-floating-promises`) es error.
- **Endpoints:** `POST /users` (registro), `POST /auth/tokens` (login, devuelve un JWT de 1 h), `GET /users/me`, `GET /posts` (`q`, `tags`, `sort=recent|popular`, `page`, `limit`), `GET /tags`, `PUT|DELETE /posts/:id/likes/me` y `GET|POST /posts/:id/comments`.
- **Autenticación:** `AuthGuard` es global (`APP_GUARD`): toda ruta exige `Authorization: Bearer` salvo las marcadas con `@Public()`. En las públicas el token es opcional: si es válido se rellena `@CurrentUser()`; si no, la petición sigue como anónima.
- **Seed:** `src/db/seed.ts` (datos en `seed-data.ts`). Usuarios `<nombre>@codeconnect.dev` (p. ej. `sofia@codeconnect.dev`), contraseña `codeconnect123`.
- **Validación:** esquemas Zod (`schemas.ts` de cada módulo) con `@Body({ schema })`; los mismos esquemas documentan Swagger (`standardSchema` en `@Api*Response`).
- **Base de datos:** SQLite con Drizzle (`@nestjs/drizzle`, driver `better-sqlite3`). El esquema está en `src/db/schema.ts`; no escribas SQL a mano. Los servicios inyectan la base con `@InjectDrizzle()`.
- **Migraciones:** tras cambiar el esquema, ejecuta `pnpm backend:db:generate` y commitea `apps/backend/drizzle/`. Se aplican solas al arrancar.
- **`DATABASE_URL`:** ruta del archivo (o `:memory:`); obligatorio en producción. En desarrollo, por defecto `%LOCALAPPDATA%/code-connect/dev.db`, fuera de OneDrive.
- **Swagger:** en `/docs` (JSON en `/docs-json`), solo si `NODE_ENV` no es `production`.
- **`JWT_SECRET`:** obligatorio en producción; sin él, en desarrollo se usa un secreto fijo.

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
