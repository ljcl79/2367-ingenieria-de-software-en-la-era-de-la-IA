const KEY = 'accessToken'

/** Con `remember` el token sobrevive al cierre del navegador */
export function saveToken(token: string, remember: boolean) {
  clearToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(KEY, token)
}

export function getToken() {
  return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY)
}

export function clearToken() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}
