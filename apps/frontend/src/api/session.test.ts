import { clearToken, getToken, saveToken } from './session.ts'

describe('session', () => {
  afterEach(clearToken)

  it.each([
    [true, localStorage, sessionStorage],
    [false, sessionStorage, localStorage],
  ])('con remember=%s guarda en un solo almacén', (remember, used, unused) => {
    saveToken('old', !remember)
    saveToken('jwt', remember)

    expect(used.getItem('accessToken')).toBe('jwt')
    expect(unused.getItem('accessToken')).toBeNull()
    expect(getToken()).toBe('jwt')
  })
})
