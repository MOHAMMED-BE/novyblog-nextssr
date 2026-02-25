import { queryOptions } from '@tanstack/react-query'
import type { AxiosInstance } from 'axios'
import { apiCall } from '@/shared/api/apiCall'

export interface Category {
    id: number
    name: string
    slug: string
}

export const categoriesKeys = {
    list: (page: number, size: number) => ['categories', page, size] as const,
}

export function categoriesOptions(api: AxiosInstance, page = 0, size = 10) {
    return queryOptions<Category[], Error>({
        queryKey: categoriesKeys.list(page, size),
        queryFn: async () => {
            const data = await apiCall<Category[]>(api, {
                url: '/categories',
                method: 'GET',
                requiresAuth: false,
                params: { page, size },
            })
            return Array.isArray(data) ? data : []
        },
        // IMPORTANT for SSR: avoid immediate refetch after hydration
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
        refetchOnMount: false,
    })
}