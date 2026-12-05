import { render, screen } from '@testing-library/react'
import { Avatar } from './Avatar.tsx'

describe('Avatar', () => {
  it('muestra la inicial', () => {
    render(<Avatar name="Sofía" />)

    expect(screen.getByText('S')).toBeInTheDocument()
  })
})
