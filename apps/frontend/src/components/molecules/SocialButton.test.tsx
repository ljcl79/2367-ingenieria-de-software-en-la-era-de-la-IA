import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialButton } from './SocialButton.tsx'

describe('SocialButton', () => {
  it('reacciona al clic', async () => {
    const onClick = vi.fn()
    render(<SocialButton name="GitHub" iconSrc="/github.png" onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
