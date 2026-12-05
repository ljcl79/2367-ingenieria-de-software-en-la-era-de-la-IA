import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

/** Etiquetas de axe que componen WCAG 2.2 nivel AA (incluye A) */
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const post = {
  id: 'p1',
  title: 'Sistema de diseño minimalista para apps móviles',
  description: 'Componentes reutilizables en React y Tailwind.',
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', name: 'Sofía' },
  tags: [{ slug: 'react', name: 'React' }],
  likesCount: 14,
  commentsCount: 5,
  sharesCount: 8,
  likedByMe: false,
}

// El preview no tiene backend: el feed se prueba con respuestas fijas
test.beforeEach(async ({ page }) => {
  await page.route('**/api/tags', (route) =>
    route.fulfill({ json: [{ id: 't1', slug: 'react', name: 'React' }] }),
  )
  await page.route('**/api/posts?*', (route) =>
    route.fulfill({ json: { items: [post], page: 1, limit: 6, total: 1 } }),
  )
})

const routes = [
  { path: '/' },
  { path: '/login', submit: 'Iniciar sesión' },
  { path: '/register', submit: 'Crear cuenta' },
  { path: '/no-existe' },
]
const forms = routes.filter((route) => route.submit)

const viewports = {
  escritorio: { width: 1280, height: 800 },
  móvil: { width: 375, height: 812 },
}

async function open(page: Page, path: string) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze()
  const report = violations.map(
    ({ id, help, nodes }) =>
      `${id}: ${help}\n` + nodes.map((n) => `  ${n.html}\n  ${n.failureSummary}`).join('\n'),
  )
  expect(report).toEqual([])
}

/**
 * Contraste entre un color del campo y el fondo de la tarjeta que lo contiene.
 * Pinta en un canvas para resolver cualquier formato de color y su transparencia.
 */
function contrast(input: Locator, part: 'border' | 'field' | 'placeholder') {
  return input.evaluate((element, part) => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const luminance = (layers: string[]) => {
      for (const layer of layers) {
        context.fillStyle = layer
        context.fillRect(0, 0, 1, 1)
      }
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
        const c = value / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const style = getComputedStyle(element)
    let card = element.parentElement!
    while (getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)') card = card.parentElement!
    const surface = getComputedStyle(card).backgroundColor

    const background = part === 'placeholder' ? [surface, style.backgroundColor] : [surface]
    const color = {
      border: style.borderTopColor,
      field: style.backgroundColor,
      placeholder: getComputedStyle(element, '::placeholder').color,
    }[part]
    const [low, high] = [luminance(background), luminance([...background, color])].sort(
      (a, b) => a - b,
    )
    return Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100
  }, part)
}

function hasFocusIndicator(page: Page) {
  return page.evaluate(() => {
    const style = getComputedStyle(document.activeElement!)
    const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
    // Tailwind deja sombras transparentes de 0px cuando no hay anillo
    const shadow = /[1-9]\d*px/.test(style.boxShadow)
    return outline || shadow
  })
}

for (const { path, submit } of routes) {
  for (const [device, viewport] of Object.entries(viewports)) {
    test(`${path} (${device}): sin violaciones de axe`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await open(page, path)
      await expectNoViolations(page)
    })

    if (submit) {
      test(`${path} (${device}): sin violaciones de axe con errores visibles`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await open(page, path)
        await page.getByRole('button', { name: submit, exact: true }).click()
        await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible()
        await expectNoViolations(page)
      })
    }
  }

  test(`${path}: reflow a 320 px sin scroll ni recortes (1.4.10)`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await open(page, path)

    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll('h1, p, a, button, input, label')]
        .filter((element) => {
          const { left, right, width } = element.getBoundingClientRect()
          return width > 0 && (left < 0 || right > document.documentElement.clientWidth)
        })
        .map((element) => element.outerHTML),
    )
    expect(overflowing).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
}

test('cada ruta tiene un título de página propio (2.4.2)', async ({ page }) => {
  const titles: string[] = []
  for (const { path } of routes) {
    await open(page, path)
    titles.push(await page.title())
  }
  expect(new Set(titles).size, `títulos: ${titles.join(' | ')}`).toBe(routes.length)
})

const tabOrder = {
  '/': [
    'code connect',
    'Publicar',
    'Feed',
    'Perfil',
    'Sobre nosotros',
    'Iniciar sesión',
    '¿Qué estás buscando?',
    'React',
    'Limpiar todo',
    'Recientes',
    '14 Me gusta',
    '8 Compartir',
    '5 Comentarios',
  ],
  '/login': [
    'Correo electrónico',
    'Contraseña',
    'Mostrar contraseña',
    'Recordarme',
    'Olvidé mi contraseña',
    'Iniciar sesión',
    'GitHub',
    'Google',
    '¡Crea tu cuenta!',
  ],
  '/register': [
    'Nombre completo',
    'Correo electrónico',
    'Contraseña',
    'Mostrar contraseña',
    'Confirmar contraseña',
    'Mostrar contraseña',
    'Crear cuenta',
    'GitHub',
    'Google',
    '¡Inicia sesión!',
  ],
  '/no-existe': ['Volver al inicio de sesión'],
}

for (const [path, names] of Object.entries(tabOrder)) {
  test(`${path}: teclado en orden lógico y con foco visible (2.1.1, 2.4.3, 2.4.7)`, async ({
    page,
  }) => {
    await open(page, path)

    for (const name of names) {
      await page.keyboard.press('Tab')
      await expect(page.locator(':focus')).toHaveAccessibleName(name)
      expect.soft(await hasFocusIndicator(page), `foco visible en "${name}"`).toBe(true)
    }
  })
}

for (const { path } of forms) {
  test(`${path}: el límite de los campos contrasta 3:1 (1.4.11)`, async ({ page }) => {
    await open(page, path)

    for (const input of await page.locator('input:not([type="checkbox"])').all()) {
      // Basta con que el borde o el relleno del campo se distingan de la tarjeta
      const ratio = Math.max(await contrast(input, 'border'), await contrast(input, 'field'))
      expect.soft(ratio, `campo "${await input.getAttribute('name')}"`).toBeGreaterThanOrEqual(3)
    }
  })

  test(`${path}: los placeholders contrastan 4,5:1 (1.4.3)`, async ({ page }) => {
    await open(page, path)

    for (const input of await page.locator('input[placeholder]').all()) {
      expect
        .soft(await contrast(input, 'placeholder'), `campo "${await input.getAttribute('name')}"`)
        .toBeGreaterThanOrEqual(4.5)
    }
  })

  test(`${path}: el foco de los campos se ve con colores forzados (2.4.7)`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await open(page, path)
    await page.keyboard.press('Tab')

    // En este modo las sombras desaparecen: solo sirve un outline
    await expect(page.locator('input:focus')).not.toHaveCSS('outline-style', 'none')
  })
}
