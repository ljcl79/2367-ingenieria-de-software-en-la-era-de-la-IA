import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialLogin } from './SocialLogin.tsx'

describe('SocialLogin', () => {
  it('informa el proveedor elegido', async () => {
    const onSelect = vi.fn()
    render(
      <SocialLogin
        providers={[{ id: 'github', name: 'GitHub', iconSrc: '/github.png' }]}
        onSelect={onSelect}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))

    expect(onSelect).toHaveBeenCalledWith('github')
  })
})
