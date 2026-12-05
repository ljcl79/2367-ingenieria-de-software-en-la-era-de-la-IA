import { fireEvent, render, screen } from '@testing-library/react'
import { PostThumbnail } from './PostThumbnail.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('PostThumbnail', () => {
  it('muestra la imagen', () => {
    render(<PostThumbnail src="/posts/a.webp" title="Mi post" />)

    expect(screen.getByRole('img', { name: 'Vista previa de Mi post' })).toHaveAttribute(
      'src',
      '/posts/a.webp',
    )
  })

  it('usa el placeholder si no hay imagen', async () => {
    const { container } = render(<PostThumbnail src={null} title="Mi post" />)

    expect(screen.getByRole('img', { name: 'Mi post: sin vista previa' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('usa el placeholder si la imagen no carga', () => {
    render(<PostThumbnail src="/posts/no-existe.webp" title="Mi post" />)

    fireEvent.error(screen.getByRole('img', { name: 'Vista previa de Mi post' }))

    expect(screen.getByText('Sin vista previa')).toBeInTheDocument()
  })
})
