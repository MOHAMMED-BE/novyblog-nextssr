import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import type { AxiosInstance } from 'axios'
import type { Article, ArticleFilters, PageResponse } from '@/types/article'
import { apiCall } from '@/shared/api/apiCall'

// keep your empty page behavior
const emptyPage = <T,>(size: number): PageResponse<T> => ({
    content: [],
    empty: true,
    first: true,
    last: true,
    number: 0,
    numberOfElements: 0,
    size,
    totalElements: 0,
    totalPages: 0,
})

export const articlesKeys = {
    infinite: (size: number, filters: ArticleFilters) => ['articles', size, filters] as const,
    bySlug: (slug: string) => ['article-by-slug', slug] as const,
}

export function articlesInfiniteOptions(api: AxiosInstance, size = 10, filters: ArticleFilters = {}) {
    return infiniteQueryOptions<PageResponse<Article>, Error>({
        queryKey: articlesKeys.infinite(size, filters),
        initialPageParam: 0,
        queryFn: async ({ pageParam }) => {
            const data = await apiCall<PageResponse<Article>>(api, {
                url: '/articles',
                method: 'GET',
                requiresAuth: false,
                params: {
                    page: pageParam,
                    size,
                    sort: 'createdAt,desc',
                    ...filters,
                },
            })
            return data ?? emptyPage<Article>(size)
        },
        getNextPageParam: (lastPage) => {
            if (!lastPage || lastPage.last) return undefined
            return lastPage.number + 1
        },
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    })
}

export function articleBySlugOptions(api: AxiosInstance, slug?: string) {
    return queryOptions<Article | null, Error>({
        queryKey: slug ? articlesKeys.bySlug(slug) : ['article-by-slug', 'missing'] as const,
        enabled: !!slug,
        queryFn: async () => {
            if (!slug) return null
            const data = await apiCall<Article | null>(api, {
                url: `/articles/slug/${slug}`,
                method: 'GET',
                requiresAuth: false,
            })
            return data ?? null
        },
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    })
}