import { render, screen } from '@testing-library/react'
import { AppLayout } from './AppLayout.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('AppLayout', () => {
  it('coloca la barra lateral y el contenido principal', async () => {
    const { container } = render(
      <AppLayout sidebar={<p>Barra</p>}>
        <h1>Contenido</h1>
      </AppLayout>,
    )

    expect(screen.getByRole('banner')).toHaveTextContent('Barra')
    expect(screen.getByRole('main')).toHaveTextContent('Contenido')
    await expectNoA11yViolations(container)
  })
})
