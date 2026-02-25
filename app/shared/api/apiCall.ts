import type { AxiosInstance, AxiosRequestConfig, Method } from 'axios'

export type ApiCallConfig<TBody = unknown> = Omit<AxiosRequestConfig<TBody>, 'url' | 'method'> & {
    url: string
    method: Method
    requiresAuth?: boolean
}

type AxiosConfigWithAuth<TBody> = AxiosRequestConfig<TBody> & { requiresAuth?: boolean }

export async function apiCall<TResponse, TBody = unknown>(
    api: AxiosInstance,
    config: ApiCallConfig<TBody>,
): Promise<TResponse> {
    const res = await api.request<TResponse>({
        url: config.url,
        method: config.method,
        params: config.params,
        data: config.data,
        headers: config.headers,
        // custom flag used by your interceptor:
        requiresAuth: config.requiresAuth,
    } as AxiosConfigWithAuth<TBody>)
    return res.data
}