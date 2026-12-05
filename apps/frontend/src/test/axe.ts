import axe from 'axe-core'

/** Etiquetas de axe que componen WCAG 2.2 nivel AA (incluye A) */
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

export async function expectNoA11yViolations(container: Element = document.body) {
  const { violations } = await axe.run(container, {
    runOnly: { type: 'tag', values: WCAG_AA_TAGS },
    // jsdom no calcula estilos: el contraste se prueba en e2e/a11y.spec.ts
    rules: { 'color-contrast': { enabled: false } },
  })
  const report = violations.map(
    ({ id, tags, help, nodes }) =>
      `${id} [${tags.filter((tag) => /^wcag\d{3,}$/.test(tag)).join(', ')}] ${help}\n` +
      nodes.map((node) => `  ${node.html}`).join('\n'),
  )
  expect(report).toEqual([])
}
