import type { KeyboardEvent } from 'react'
import type { Sort, Tag } from '../../api/posts.ts'
import { Chip } from '../atoms/Chip.tsx'
import { SearchField } from '../molecules/SearchField.tsx'

type FeedFiltersProps = {
  search: string
  tags: Tag[]
  selectedTags: string[]
  sort: Sort
  /** Id del tabpanel que controlan las pestañas */
  panelId: string
  onSearch: (value: string) => void
  onToggleTag: (slug: string) => void
  onClear: () => void
  onSort: (sort: Sort) => void
}

const tabs: { id: Sort; label: string }[] = [
  { id: 'recent', label: 'Recientes' },
  { id: 'popular', label: 'Populares' },
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export function FeedFilters(props: FeedFiltersProps) {
  const { search, tags, selectedTags, sort, panelId } = props

  // Patrón de pestañas: las flechas cambian de pestaña y mueven el foco
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next = tabs.find((tab) => tab.id !== sort)!.id
    props.onSort(next)
    event.currentTarget.querySelector<HTMLElement>(`#tab-${next}`)?.focus()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <SearchField
          label="¿Qué estás buscando?"
          value={search}
          maxLength={100}
          onChange={(event) => props.onSearch(event.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Filtrar por etiqueta" className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Chip
                key={tag.slug}
                selected={selectedTags.includes(tag.slug)}
                onClick={() => props.onToggleTag(tag.slug)}
              >
                {tag.name}
              </Chip>
            ))}
          </div>
          <button
            type="button"
            onClick={props.onClear}
            className={`min-h-6 cursor-pointer rounded text-[13px] font-medium text-muted hover:text-foreground ${focus}`}
          >
            Limpiar todo
          </button>
        </div>
      </div>
      <div
        role="tablist"
        aria-label="Ordenar publicaciones"
        className="flex justify-center gap-8 pt-1"
        onKeyDown={handleKeyDown}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={sort === tab.id}
            aria-controls={panelId}
            tabIndex={sort === tab.id ? 0 : -1}
            onClick={() => props.onSort(tab.id)}
            className={`cursor-pointer border-b-2 border-transparent pb-1.5 text-[15px] leading-5 font-semibold text-muted aria-selected:border-accent aria-selected:text-accent ${focus}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
