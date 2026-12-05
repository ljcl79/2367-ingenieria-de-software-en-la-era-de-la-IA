# Plan: ajustar la vista de login al diseño de Figma (nodo 1:186)

## Contexto

La página de login se construyó tomando como referencia una captura (`public/login.png`), no el archivo de Figma. Por eso usa recursos de baja resolución sacados de esa imagen (`banner-login.png`, de 463×636 px, y los iconos `github.png` y `gmail.png`), y varios componentes atómicos tienen medidas aproximadas. Ahora se toma como fuente el nodo `1:186` de Figma (`Iniciar Sesión (Desktop)`), como ya se hizo con el registro.

El layout general de `AuthLayout` coincide con Figma: tarjeta de 1024 px, padding de 33 px, banner de 463 px y columna de contenido entre 511 px y 942 px. Los espaciados verticales de `LoginPage` también coinciden: 32 px entre bloques y 24 px dentro del formulario. Lo que cambia son los recursos y los detalles de los átomos.

## Diferencias detectadas y solución

| # | Elemento | Figma | Ahora | Solución |
|---|---|---|---|---|
| 1 | Marcas de agua del fondo | Dos SVG decorativos, arriba a la izquierda y abajo a la derecha | No aparecen en el login | Pasar `watermarks` a `AuthLayout` en `LoginPage`; los SVG ya están en `public/` |
| 2 | Banner izquierdo | Foto con degradado y logo "code connect", exportable a 2x | `banner-login.png` recortado de la captura (463×636, borroso en pantallas retina) | Exportar el nodo `1:195` a PNG 2x con `download_assets` y sustituir `public/banner-login.png`; también mejora `NotFoundPage`, que usa el mismo archivo |
| 3 | Botones sociales | Círculo de 44 px con fondo `field`, borde `line` y un SVG de 20 px; 32 px entre botones; etiqueta de 12 px en peso medium | PNG de 44 px recortados de la captura; 40 px entre botones (`gap-10`); etiqueta en peso normal | `SocialButton` dibuja el círculo con Tailwind y un `<img>` de 20 px; `SocialLogin` pasa a `gap-8`. Descargar `github.svg` y `google.svg` del nodo `1:253` a `public/`, usarlos en `LoginPage` y `RegisterPage`, y borrar `github.png` y `gmail.png` |
| 4 | Checkbox "Recordarme" | Caja de 18 px con fondo `field`, borde `#888`, radio de 4 px y check claro; 7–8 px hasta el texto | Checkbox nativo de 16 px con `accent-muted` (se ve el control del sistema) | `Checkbox`: `appearance-none`, caja de 18 px con borde y fondo, y check SVG superpuesto con `peer-checked` |
| 5 | Botón principal | 52 px de alto (`py-4 px-6`); texto `#002105` | 48 px (`py-3.5 px-4`); texto `surface` (`#171d1f`) | `Button`: `px-6 py-4` y un token nuevo, `--color-on-accent: #002105` (`text-on-accent`) |
| 6 | Inputs | 40 px de alto (`py-[9px]`); fondo `#222a2d`; borde `#2e383c` | 38 px (`py-2`); tokens `#212a2c` y `#2e3638` | `Input`: `py-[9px]`. Ajustar `--color-field` y `--color-line` en `index.css` a los valores de Figma; el borde de la tarjeta también pasa a `#2e383c` |
| 7 | Botón del ojo | Área de 32 px, 8 px desde el borde derecho; padding derecho del input de 45 px | Icono suelto a 12 px del borde (`right-3`); padding de 40 px (`pr-10`) | `FormField`: contenedor `right-1` y padding `pr-11`. `PasswordField`: botón `size-8` centrado, con un área de clic más grande |
| 8 | Título | Mulish bold 32/40, tracking −0.25 px | `text-[31px] leading-tight` | `Heading`: `text-[32px] leading-10 tracking-[-0.25px]` |
| 9 | Texto del divisor | 12 px en peso medium, tracking 0.2 px | 12 px en peso normal | `Divider`: añadir `font-medium tracking-[0.2px]` |
| 10 | Enlace "¡Crea tu cuenta!" | 4 px entre texto e icono | 6 px (`gap-1.5`) | `Link`, variante `accent`: `gap-1` |

Los puntos 3 y del 5 al 10 cambian componentes compartidos, así que también afectan al registro, que usa los mismos tokens en Figma. Lo acercan más al diseño; por ejemplo, el botón de registro también mide 52 px en Figma.

**Se mantiene igual:** el logo dentro del banner. Va incluido en la exportación, igual que en el registro, que ya se validó. El icono del ojo sigue siendo el átomo `Icon` (18 px frente a 16 px en Figma), para no duplicar iconos.

## Archivos

- `apps/frontend/src/pages/LoginPage.tsx`: añadir `watermarks` y usar los iconos `.svg`.
- `apps/frontend/src/pages/RegisterPage.tsx`: usar los iconos `.svg`.
- `apps/frontend/src/components/molecules/SocialButton.tsx`: dibujar el círculo y poner la etiqueta en peso medium.
- `apps/frontend/src/components/organisms/SocialLogin.tsx`: pasar a `gap-8`.
- `apps/frontend/src/components/atoms/Checkbox.tsx`: caja personalizada.
- `apps/frontend/src/components/atoms/Button.tsx`, `Input.tsx`, `Heading.tsx`, `Divider.tsx` y `Link.tsx`: ajustes de medidas y peso.
- `apps/frontend/src/components/molecules/FormField.tsx` y `PasswordField.tsx`: posición y área del botón del ojo.
- `apps/frontend/src/index.css`: ajustar `field` y `line`, y añadir `on-accent`.
- `apps/frontend/public/`: sustituir `banner-login.png`, añadir `github.svg` y `google.svg`, y borrar `github.png` y `gmail.png`. `login.png` se conserva como referencia; no se usa en el código.

## Pruebas

- `Checkbox.test.tsx` comprueba que se marca y desmarca al hacer clic en la etiqueta. Si no lo comprueba ya, se añade, porque cambia el control.
- `SocialButton.test.tsx` comprueba que sigue teniendo nombre accesible ("GitHub") y que llama a `onClick`.
- Los demás tests no deberían cambiar, porque prueban comportamiento y no estilos.

## Verificación

1. Ejecutar `pnpm frontend:test`, `pnpm frontend:build` y `pnpm lint`.
2. Levantar `vite preview` y hacer capturas de `/login` y `/register` con Chrome headless a 1024×1024. Comparar `/login` con la captura de Figma del nodo `1:186` y `/register` con la del nodo `1:89`, revisando marcas de agua, nitidez del banner, checkbox, botones sociales, altura del botón y de los inputs, y posición del ojo.
3. Comprobar que cada recurso de `public/` existe, no está vacío y se usa en la página correcta.
