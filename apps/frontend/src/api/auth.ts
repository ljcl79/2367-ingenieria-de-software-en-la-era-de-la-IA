import { postJson } from './client.ts'

export type Credentials = { email: string; password: string }

export type User = { id: string; name: string; email: string; createdAt: string }

export type Token = { accessToken: string; tokenType: 'Bearer'; expiresIn: number }

export function register(input: Credentials & { name: string }) {
  return postJson<User>('/users', input)
}

export function signIn(input: Credentials) {
  return postJson<Token>('/auth/tokens', input)
}
