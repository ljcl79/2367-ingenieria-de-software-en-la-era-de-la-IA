import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PostStat } from './PostStat.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

describe('PostStat', () => {
  it('nombra la acción con su contador', async () => {
    const onClick = vi.fn()
    const { container } = render(
      <PostStat icon={<svg />} count={3} label="Me gusta" aria-pressed={false} onClick={onClick} />,
    )

    await userEvent.click(screen.getByRole('button', { name: '3 Me gusta', pressed: false }))

    expect(onClick).toHaveBeenCalledOnce()
    await expectNoA11yViolations(container)
  })
})
