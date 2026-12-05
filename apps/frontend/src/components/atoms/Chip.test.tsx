import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Chip } from './Chip.tsx'

describe('Chip', () => {
  it('anuncia si está seleccionado y responde al clic', async () => {
    const onClick = vi.fn()
    render(
      <Chip selected onClick={onClick}>
        React
      </Chip>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'React', pressed: true }))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
