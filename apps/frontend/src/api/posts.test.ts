import { createComment, likePost, listComments, listPosts, listTags, unlikePost } from './posts.ts'
import { mockHttp } from '../test/http.ts'

describe('api de posts', () => {
  const serverMock = vi.fn()

  beforeEach(() => {
    mockHttp(serverMock)
    serverMock.mockImplementation(async () => Response.json({}))
  })

  afterEach(() => {
    serverMock.mockReset()
  })

  it('envía solo los filtros con valor', async () => {
    await listPosts({ q: '', tags: [], sort: 'recent', page: 1 })
    await listPosts({ q: 'css grid', tags: ['react', 'ux'], sort: 'popular', page: 2 })

    expect(serverMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/posts?sort=recent&page=1',
      '/api/posts?sort=popular&page=2&q=css+grid&tags=react%2Cux',
    ])
  })

  it.each([
    [() => listTags(), 'GET', '/api/tags'],
    [() => likePost('1'), 'PUT', '/api/posts/1/likes/me'],
    [() => unlikePost('1'), 'DELETE', '/api/posts/1/likes/me'],
    [() => listComments('1'), 'GET', '/api/posts/1/comments?limit=50'],
    [() => createComment('1', 'Hola'), 'POST', '/api/posts/1/comments'],
  ])('usa el método y la ruta correctos (%#)', async (call, method, url) => {
    await call()

    expect(serverMock).toHaveBeenCalledWith(url, expect.objectContaining({ method }))
  })
})
