import axios from 'axios'
import { getToken } from './session.ts'

export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

export const CONNECTION_ERROR = 'No pudimos conectar con el servidor. Inténtalo de nuevo.'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Las respuestas de error pasan a ApiError; los fallos de red se propagan tal cual
http.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error) || !error.response) throw error
  // Formato de Nest: { statusCode, message, error }; un proxy caído no envía JSON
  const { status, statusText, data } = error.response
  throw new ApiError(status, [data?.message ?? statusText].flat().join(', '))
})

export async function getJson<T>(path: string) {
  return (await http.get<T>(path)).data
}

export async function postJson<T>(path: string, body: unknown) {
  return (await http.post<T>(path, body)).data
}

export async function putResource(path: string) {
  await http.put(path)
}

export async function deleteResource(path: string) {
  await http.delete(path)
}
