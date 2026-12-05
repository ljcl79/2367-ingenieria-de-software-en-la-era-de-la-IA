# Plan: tamaños y colores con tokens de Tailwind (frontend)

## Contexto

Al trasladar Figma a código quedaron valores arbitrarios de Tailwind en los componentes, como `text-[15px]`, `size-[18px]`, `tracking-[0.2px]` y `w-[463px]`. Además, los colores hexadecimales están en `@theme` solo como tokens semánticos sueltos. El objetivo es usar únicamente la escala de Tailwind: el tamaño estándar más próximo y, en los empates, el que mejor encaja con el interlineado de Figma, según lo acordado. Los colores se organizarán en una paleta del proyecto ampliando el tema, y los nombres semánticos que ya usan los componentes apuntarán a esa paleta.

## 1. Paleta en `apps/frontend/src/index.css`

Se amplía el tema sin sobrescribir la paleta por defecto de Tailwind. Hay dos capas.

**Paleta del proyecto** (`@theme`): genera utilidades como `bg-ink-900` o `text-mint-300`.

| Token | Hex | Uso actual |
|---|---|---|
| `--color-ink-950` | `#01080e` | fondo de la página |
| `--color-ink-900` | `#171d1f` | tarjeta |
| `--color-ink-800` | `#222a2d` | inputs y botones sociales |
| `--color-ink-700` | `#2e383c` | bordes y divisores |
| `--color-ink-400` | `#888888` | borde del checkbox |
| `--color-ink-300` | `#bcbcbc` | texto secundario |
| `--color-ink-200` | `#e1e1e1` | texto principal |
| `--color-mint-300` | `#81fe88` | acento |
| `--color-mint-950` | `#002105` | texto sobre el acento |
| `--color-coral-300` | `#ff8f8f` | errores |

**Alias semánticos** (`@theme inline`, con `var()` a la paleta): `background`, `surface`, `field`, `line`, `control`, `accent`, `on-accent`, `foreground`, `muted` y `danger`. Conservan sus nombres actuales, así que los componentes no cambian, y el único sitio con hexadecimales es la paleta.

## 2. Valores arbitrarios que se sustituyen

| Archivo | Ahora | Token | Motivo |
|---|---|---|---|
| `atoms/Heading.tsx` | `text-[32px]` y `tracking-[-0.25px]` | `text-3xl` (30 px) y sin `tracking` | 30 es el valor más próximo a 32; la diferencia de −0,25 px está más cerca de `normal` que de `tight` (unos −0,8 px). Se mantiene `leading-10` |
| `atoms/Button.tsx` | `text-[15px]` | `text-sm` | empate entre 14 y 16; `text-sm` da un interlineado de 20 px, igual que Figma |
| `atoms/Link.tsx`, variante `accent` | `text-[15px]` | `text-sm` | mismo caso que el botón |
| `atoms/Link.tsx`, variante `subtle` | `text-[13px]` | `text-xs` | empate entre 12 y 14; según lo acordado |
| `atoms/Label.tsx` | `text-[13px]` | `text-xs` | ídem; se mantiene `leading-4` |
| `atoms/Divider.tsx` y `molecules/SocialButton.tsx` | `tracking-[0.2px]` | `tracking-wide` | 0,025 em ≈ 0,3 px, más cerca que `normal` |
| `atoms/Icon.tsx` y `atoms/Checkbox.tsx` | `size-[18px]` | `size-4.5` | la escala de espaciado de Tailwind v4 admite múltiplos de 0,25 (4,5 × 4 px = 18 px), así que es un token exacto |
| `atoms/Input.tsx` | `py-[9px]` | `py-2.25` | lo mismo: 2,25 × 4 px = 9 px |
| `templates/AuthLayout.tsx` | `w-[463px]` en el banner, `gap-12` y `lg:pr-4` | `lg:grid lg:grid-cols-2 gap-8`, banner `w-full` y contenido `lg:px-4` | dos columnas iguales con 32 px de separación dan exactamente 463 px dentro de los 958 px de la tarjeta (las 6 de 12 columnas de Figma) |

No hay colores hexadecimales en los componentes; todos usan ya los tokens. Los SVG de `public/` mantienen sus colores, porque son recursos exportados de Figma y no se pintan con Tailwind.

## 3. Impacto visual previsto

- El título baja de 32 a 30 px.
- Las etiquetas y "Olvidé mi contraseña" bajan de 13 a 12 px.
- El texto del botón y de los enlaces verdes baja de 15 a 14 px.
- El resto queda igual al píxel, incluido el layout.
- Afecta por igual a login, registro y la página 404.

## Verificación

1. Ejecutar `pnpm frontend:test`, `pnpm frontend:build` y `pnpm lint`. Los tests prueban comportamiento, así que no deberían cambiar.
2. Buscar con `grep` en `apps/frontend/src` el patrón `\[[0-9.-]+px\]` y `#[0-9a-f]` fuera de la paleta de `index.css`. No debe quedar ninguno.
3. Hacer capturas de `/login` y `/register` con Chrome headless a 1024×1024 y compararlas con las anteriores: mismo layout y solo las reducciones de tamaño de la sección 3.
