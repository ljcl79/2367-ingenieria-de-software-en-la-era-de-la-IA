import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedFilters } from './FeedFilters.tsx'
import { expectNoA11yViolations } from '../../test/axe.ts'

function renderFilters() {
  const handlers = {
    onSearch: vi.fn(),
    onToggleTag: vi.fn(),
    onClear: vi.fn(),
    onSort: vi.fn(),
  }
  const view = render(
    <>
      <FeedFilters
        search=""
        tags={[{ slug: 'react', name: 'React' }]}
        selectedTags={[]}
        sort="recent"
        panelId="panel"
        {...handlers}
      />
      <div id="panel" role="tabpanel" aria-labelledby="tab-recent" />
    </>,
  )
  return { ...view, ...handlers }
}

describe('FeedFilters', () => {
  it('notifica búsqueda, etiqueta, limpieza y orden', async () => {
    const { onSearch, onToggleTag, onClear, onSort } = renderFilters()

    await userEvent.type(screen.getByRole('searchbox'), 'a')
    await userEvent.click(screen.getByRole('button', { name: 'React' }))
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar todo' }))
    await userEvent.click(screen.getByRole('tab', { name: 'Populares' }))

    expect(onSearch).toHaveBeenCalledWith('a')
    expect(onToggleTag).toHaveBeenCalledWith('react')
    expect(onClear).toHaveBeenCalledOnce()
    expect(onSort).toHaveBeenCalledWith('popular')
  })

  it('cambia de pestaña con las flechas', async () => {
    const { onSort } = renderFilters()

    screen.getByRole('tab', { name: 'Recientes' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(onSort).toHaveBeenCalledWith('popular')
    expect(screen.getByRole('tab', { name: 'Populares' })).toHaveFocus()
  })

  it('no tiene violaciones de accesibilidad WCAG AA', async () => {
    const { container } = renderFilters()

    await expectNoA11yViolations(container)
  })
})
