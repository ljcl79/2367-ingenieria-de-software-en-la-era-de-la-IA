import { render, screen } from '@testing-library/react'
import { FormField } from './FormField.tsx'

describe('FormField', () => {
  it('asocia la etiqueta y el error con el input', () => {
    render(<FormField label="Correo" error="Campo obligatorio" />)
    const input = screen.getByLabelText('Correo')

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Campo obligatorio')
  })
})
