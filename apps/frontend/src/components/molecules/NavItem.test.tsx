import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { NavItem } from './NavItem.tsx'

describe('NavItem', () => {
  it('marca la página actual', () => {
    render(
      <MemoryRouter>
        <NavItem icon={null} label="Feed" to="/" active />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  })

  it('es un botón cuando no navega', async () => {
    const onClick = vi.fn()
    render(<NavItem icon={null} label="Salir" onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
