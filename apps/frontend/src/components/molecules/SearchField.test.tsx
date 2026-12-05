import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchField } from './SearchField.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('SearchField', () => {
  it('tiene etiqueta accesible y notifica lo escrito', async () => {
    const onChange = vi.fn()
    const { container } = render(<SearchField label="Buscar" onChange={onChange} />)

    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'css')

    expect(onChange).toHaveBeenCalledTimes(3)
    await expectNoA11yViolations(container)
  })
})
