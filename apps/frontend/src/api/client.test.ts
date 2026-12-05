import { ApiError, getJson, postJson, putResource } from './client.ts'
import { mockHttp } from '../test/http.ts'

describe('postJson', () => {
  const serverMock = vi.fn()

  beforeEach(() => {
    mockHttp(serverMock)
  })

  afterEach(() => {
    serverMock.mockReset()
    sessionStorage.clear()
  })

  it('envía JSON y devuelve la respuesta', async () => {
    serverMock.mockResolvedValue(Response.json({ ok: true }))

    await expect(postJson('/users', { name: 'Ada' })).resolves.toEqual({ ok: true })
    expect(serverMock).toHaveBeenCalledWith('/api/users', {
      method: 'POST',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      body: '{"name":"Ada"}',
    })
    expect(serverMock.mock.calls[0][1].headers).not.toHaveProperty('Authorization')
  })

  it('envía el token y admite respuestas 204', async () => {
    sessionStorage.setItem('accessToken', 'jwt')
    serverMock
      .mockResolvedValueOnce(Response.json([]))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    await getJson('/posts')
    await expect(putResource('/posts/1/likes/me')).resolves.toBeUndefined()

    expect(serverMock).toHaveBeenLastCalledWith('/api/posts/1/likes/me', {
      method: 'PUT',
      headers: expect.objectContaining({ Authorization: 'Bearer jwt' }),
      body: undefined,
    })
  })

  it('propaga los fallos de red sin convertirlos en ApiError', async () => {
    serverMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const error = await getJson('/posts').catch((cause: unknown) => cause)

    expect(error).toBeInstanceOf(Error)
    expect(error).not.toBeInstanceOf(ApiError)
  })

  it.each([
    [Response.json({ message: 'Email already registered' }, { status: 409 }), 409, 'Email already registered'],
    [Response.json({ message: ['a', 'b'] }, { status: 400 }), 400, 'a, b'],
    [new Response('<html>', { status: 502, statusText: 'Bad Gateway' }), 502, 'Bad Gateway'],
  ])('convierte el error %# en ApiError', async (response, status, message) => {
    serverMock.mockResolvedValue(response)

    const error = await postJson('/users', {}).catch((cause: unknown) => cause)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status, message })
  })
})
