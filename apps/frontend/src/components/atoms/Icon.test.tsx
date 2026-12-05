import { render } from '@testing-library/react'
import { Icon } from './Icon.tsx'

describe('Icon', () => {
  it('dibuja un SVG decorativo', () => {
    const { container } = render(<Icon name="eye" />)

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('path')).toHaveAttribute('d')
  })

  it('puede rellenar el trazo', () => {
    const { container } = render(<Icon name="heart" filled />)

    expect(container.querySelector('svg')).toHaveAttribute('fill', 'currentColor')
  })
})
