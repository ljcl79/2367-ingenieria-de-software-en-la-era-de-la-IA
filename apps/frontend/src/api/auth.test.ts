import { register, signIn } from './auth.ts'
import { mockHttp } from '../test/http.ts'

describe('auth', () => {
  const serverMock = vi.fn()

  beforeEach(() => {
    mockHttp(serverMock.mockImplementation(async () => Response.json({})))
  })

  afterEach(() => {
    serverMock.mockReset()
  })

  it('usa el recurso de cada operación', async () => {
    const credentials = { email: 'ada@example.com', password: 'password123' }

    await register({ name: 'Ada', ...credentials })
    await signIn(credentials)

    expect(serverMock.mock.calls.map(([url]) => url)).toEqual(['/api/users', '/api/auth/tokens'])
  })
})
