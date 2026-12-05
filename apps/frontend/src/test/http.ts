import { AxiosError, type AxiosResponse } from 'axios'
import { http } from '../api/client.ts'

type Request = { method: string; headers: Record<string, string>; body?: string }

type Handler = (url: string, request: Request) => Response | Promise<Response>

/** Sustituye el transporte de axios: no sale ninguna petición real */
export function mockHttp(handler: Handler) {
  http.defaults.adapter = async (config) => {
    let reply: Response
    try {
      reply = await handler(`${config.baseURL}${config.url}`, {
        method: config.method!.toUpperCase(),
        headers: config.headers.toJSON() as Record<string, string>,
        body: config.data as string | undefined,
      })
    } catch (cause) {
      throw new AxiosError((cause as Error).message, AxiosError.ERR_NETWORK, config)
    }

    const response: AxiosResponse = {
      data: await reply.text(),
      status: reply.status,
      statusText: reply.statusText,
      headers: Object.fromEntries(reply.headers),
      config,
    }
    if (config.validateStatus?.(reply.status) === false) {
      throw new AxiosError('Request failed', AxiosError.ERR_BAD_RESPONSE, config, null, response)
    }
    return response
  }
}
