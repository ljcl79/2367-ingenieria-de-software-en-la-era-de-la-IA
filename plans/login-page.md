# Plan: página de login (frontend)

## Contexto
Primera pantalla real de Code Connect, a partir de `apps/frontend/public/login.png`. Según CLAUDE.md, el frontend usa atomic design y Tailwind, y cada componente lleva su test. Ninguna de esas herramientas está instalada todavía. La página de registro se construirá más adelante con el mismo layout, otro banner y otros campos, así que el layout y los campos se diseñan para reutilizarse.

Decisiones tomadas:
- El envío del formulario solo valida y llama a `onSubmit`, sin conexión con el backend.
- Se añade react-router con `/login`; `/register` queda pendiente.

## Tarea 1: tooling del frontend
- Instalar `tailwindcss` y `@tailwindcss/vite` (Tailwind v4, plugin en `vite.config.ts`).
- Instalar `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` y `@testing-library/jest-dom`; configurar `test` en `vite.config.ts` (environment jsdom, `globals`, `setupFiles: src/test/setup.ts`).
- Instalar `react-router`.
- Scripts: `test` y `test:watch` en `apps/frontend/package.json`; en la raíz, `frontend:test` y `pnpm test` = `pnpm -r run test`.
- Limpiar la plantilla de Vite: `App.css`, `src/assets/*`, el contenido de `App.tsx`; `index.css` pasa a `@import "tailwindcss"` con `@theme` (tokens de color: fondo `#01080E`, tarjeta `#171D1F`, input `#212A2C`, acento verde `#81FE88`, texto gris; fuente Prompt de Google Fonts en `index.html`). Título `Code Connect` y `lang="es"`.

## Tarea 2: componentes (atomic design, en `src/components/`)
Cada componente con su `*.test.tsx` al lado.

**Átomos** (`atoms/`)
- `Button`: variante primaria verde, ancho completo, `icon` opcional a la derecha.
- `Input`: input con estilos base; reenvía props nativas y `ref`.
- `Label`
- `Checkbox`: con etiqueta.
- `Link`: envuelve el `Link` de react-router, con variantes `subtle` (subrayado gris) y `accent` (verde).
- `Heading` y `Text`
- `Divider`: línea con texto opcional ("o continúa con otras cuentas").
- `Icon`s: flecha, ojo / ojo tachado, registro, como SVG inline.

**Moléculas** (`molecules/`)
- `FormField`: label, input y mensaje de error (asocia `id`, `aria-invalid`, `aria-describedby`). Se reutiliza en registro.
- `PasswordField`: `FormField` con botón ojo para mostrar u ocultar la contraseña.
- `SocialButton`: imagen circular y nombre (GitHub / Google).

**Organismos** (`organisms/`)
- `LoginForm`: correo o usuario, contraseña, "Recordarme", "Olvidé mi contraseña" y el botón. Validación de campos requeridos; llama a `onSubmit({ identifier, password, remember })`.
- `SocialLogin`: divisor y lista de `SocialButton` (props `providers`, `onSelect`).

**Templates** (`templates/`)
- `AuthLayout`: fondo oscuro con la tarjeta de dos columnas. Props: `bannerSrc`, `bannerAlt` y `children` (el panel derecho). El banner ya incluye el logo, así que no hace falta un componente aparte. En móvil se oculta el banner y queda una columna. Es la pieza que reutilizará el registro.

## Tarea 3: página y rutas
- `src/pages/LoginPage.tsx`: `AuthLayout` con `/banner-login.png`, título y subtítulo, `LoginForm`, `SocialLogin` (`/github.png`, `/gmail.png`) y el pie "¿Aún no tienes cuenta? ¡Crea tu cuenta!" enlazado a `/register`. `onSubmit` deja un TODO para la integración con el backend.
- `src/App.tsx`: `BrowserRouter` con `/` que redirige a `/login` y `/login` que muestra `LoginPage`.
- Test de `LoginPage`: renderiza los textos principales, envía el formulario válido y tiene el enlace a registro.
- Las formas decorativas del fondo de la maqueta se omiten (no hay asset); se puede añadir luego si llega un SVG.

## Tarea 4: documentación y commits
- Actualizar CLAUDE.md: quitar "Estado actual", añadir `pnpm frontend:test` y la ejecución de un solo test.
- Commits convencionales, por ejemplo: `build(frontend): add tailwind, vitest and react-router`, `feat(frontend): add login page`, `docs: update CLAUDE.md`.

## Verificación
- `pnpm test` (frontend y backend), `pnpm lint` y `pnpm build` en verde.
- `pnpm frontend:dev`, abrir http://localhost:5173/login y comparar visualmente con `login.png`; probar el ojo de la contraseña, la validación con campos vacíos y el enlace a `/register`.

