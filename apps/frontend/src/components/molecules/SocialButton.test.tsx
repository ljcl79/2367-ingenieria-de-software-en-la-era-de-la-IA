import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialButton } from './SocialButton.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('SocialButton', () => {
  it('reacciona al clic', async () => {
    const onClick = vi.fn()
    render(<SocialButton name="GitHub" iconSrc="/github.svg" onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = render(<SocialButton name="GitHub" iconSrc="/github.svg" />)

    await expectNoA11yViolations(container)
  })
})
