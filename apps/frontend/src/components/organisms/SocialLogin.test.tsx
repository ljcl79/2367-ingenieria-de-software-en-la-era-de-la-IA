import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialLogin } from './SocialLogin.tsx'

describe('SocialLogin', () => {
  it('muestra el texto separador indicado', () => {
    render(<SocialLogin providers={[]} label="o regístrate con otras cuentas" />)

    expect(screen.getByText('o regístrate con otras cuentas')).toBeInTheDocument()
  })

  it('informa el proveedor elegido', async () => {
    const onSelect = vi.fn()
    render(
      <SocialLogin
        providers={[{ id: 'github', name: 'GitHub', iconSrc: '/github.svg' }]}
        onSelect={onSelect}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'GitHub' }))

    expect(onSelect).toHaveBeenCalledWith('github')
  })
})
