import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { FeedPage } from './FeedPage.tsx'
import { expectNoA11yViolations } from '../test/axe.ts'
import { makePost } from '../test/posts.ts'
import { mockHttp } from '../test/http.ts'

const posts = [
  makePost(),
  makePost({ id: 'p2', title: 'Sin imagen', thumbnailUrl: null, likesCount: 2 }),
]

const serverMock = vi.fn()

function respond(url: string, { method }: RequestInit) {
  if (url.startsWith('/api/tags')) {
    return Response.json([{ id: 't1', slug: 'react', name: 'React' }])
  }
  if (method === 'PUT' || method === 'DELETE') return new Response(null, { status: 204 })
  if (url.includes('/comments')) return Response.json({ items: [], total: 0 })
  return Response.json({ items: posts, page: 1, limit: 6, total: 2 })
}

function Location() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

async function renderFeed() {
  const view = render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/login" element={<p>Página de login</p>} />
      </Routes>
      <Location />
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { name: 'Sin imagen' })
  return view
}

const card = (name: string) => within(screen.getByRole('article', { name }))
const called = (method: string, url: string) =>
  serverMock.mock.calls.some(([u, init]) => u === url && init.method === method)

describe('FeedPage', () => {
  beforeEach(() => {
    mockHttp(serverMock)
    serverMock.mockImplementation(async (url, init) => respond(url, init))
  })

  afterEach(() => {
    serverMock.mockReset()
    sessionStorage.clear()
  })

  it('muestra los posts, con placeholder si falta la imagen', async () => {
    const { container } = await renderFeed()

    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(card('Sin imagen').getByText('Sin vista previa')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('lleva al invitado al login al dar like, sin llamar a la API', async () => {
    await renderFeed()

    await userEvent.click(card('Sin imagen').getByRole('button', { name: '2 Me gusta' }))

    expect(screen.getByText('Página de login')).toBeInTheDocument()
    expect(called('PUT', '/api/posts/p2/likes/me')).toBe(false)
  })

  it('no deja comentar al invitado', async () => {
    await renderFeed()

    await userEvent.click(card('Sin imagen').getByRole('button', { name: '5 Comentarios' }))

    expect(await screen.findByText('Todavía no hay comentarios.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Tu comentario')).not.toBeInTheDocument()
  })

  it('da like con sesión y actualiza el contador', async () => {
    sessionStorage.setItem('accessToken', 'jwt')
    await renderFeed()

    await userEvent.click(card('Sin imagen').getByRole('button', { name: '2 Me gusta' }))

    expect(
      card('Sin imagen').getByRole('button', { name: '3 Me gusta', pressed: true }),
    ).toBeInTheDocument()
    expect(called('PUT', '/api/posts/p2/likes/me')).toBe(true)
  })

  it('revierte el like y cierra la sesión si el token expiró', async () => {
    sessionStorage.setItem('accessToken', 'viejo')
    serverMock.mockImplementation(async (url, init) =>
      init.method === 'PUT'
        ? Response.json({ message: 'Invalid token' }, { status: 401 })
        : respond(url, init),
    )
    await renderFeed()

    await userEvent.click(card('Sin imagen').getByRole('button', { name: '2 Me gusta' }))

    expect(await screen.findByText(/Tu sesión expiró/)).toBeInTheDocument()
    expect(card('Sin imagen').getByRole('button', { name: '2 Me gusta' })).toBeInTheDocument()
    expect(sessionStorage.getItem('accessToken')).toBeNull()
  })

  it('publica un comentario con sesión', async () => {
    sessionStorage.setItem('accessToken', 'jwt')
    serverMock.mockImplementation(async (url, init) =>
      init.method === 'POST'
        ? Response.json(
            { id: 'c1', body: 'Hola', createdAt: '', author: { id: 'u', name: 'Ada' } },
            { status: 201 },
          )
        : respond(url, init),
    )
    await renderFeed()

    await userEvent.click(card('Sin imagen').getByRole('button', { name: '5 Comentarios' }))
    await screen.findByText('Todavía no hay comentarios.')
    await userEvent.type(screen.getByLabelText('Tu comentario'), 'Hola')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))

    expect(await screen.findByText('Hola')).toBeInTheDocument()
    expect(card('Sin imagen').getByRole('button', { name: '6 Comentarios' })).toBeInTheDocument()
  })

  it('refleja búsqueda, etiqueta y orden en la URL y en la petición', async () => {
    await renderFeed()

    await userEvent.click(screen.getByRole('button', { name: 'React' }))
    await userEvent.click(screen.getByRole('tab', { name: 'Populares' }))
    await userEvent.type(screen.getByRole('searchbox'), 'css')

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/?tags=react&sort=popular&q=css'),
    )
    expect(called('GET', '/api/posts?sort=popular&page=1&q=css&tags=react')).toBe(true)

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar todo' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByTestId('location')).toHaveTextContent('/?sort=popular')
  })

  it('avisa si el feed no carga', async () => {
    serverMock.mockRejectedValue(new TypeError('Failed to fetch'))
    render(
      <MemoryRouter>
        <FeedPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
  })
})
