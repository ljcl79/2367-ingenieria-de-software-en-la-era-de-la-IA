import { render } from '@testing-library/react'
import { MaskIcon } from './MaskIcon.tsx'

describe('MaskIcon', () => {
  it('es decorativo y respeta el tamaño', () => {
    const { container } = render(<MaskIcon src="/icons/feed.svg" size={22} />)

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstChild).toHaveStyle({ width: '22px', height: '22px' })
  })
})
