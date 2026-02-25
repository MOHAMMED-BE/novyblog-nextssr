import { queryOptions } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { apiCall } from '@/shared/api/apiCall';
import type { Article } from '@/types/article';
import { ArticleComment } from './article-comments.types';

export const articleDetailsKeys = {
    bySlug: (slug: string) => ['article-by-slug', slug] as const,
    comments: (articleId: number) => ['article-comments', articleId] as const,
};

export function articleBySlugOptionsSSR(api: AxiosInstance, slug: string) {
    return queryOptions<Article | null, Error>({
        queryKey: articleDetailsKeys.bySlug(slug),
        queryFn: async () => {
            const data = await apiCall<Article | null>(api, {
                url: `/articles/slug/${slug}`,
                method: 'GET',
                requiresAuth: false,
            });
            return data ?? null;
        },
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    });
}

export function articleCommentsOptionsSSR(api: AxiosInstance, articleId: number) {
    return queryOptions<ArticleComment[], Error>({
        queryKey: articleDetailsKeys.comments(articleId),
        queryFn: async () => {
            const data = await apiCall<ArticleComment[]>(api, {
                url: `/articles/${articleId}/comments`,
                method: 'GET',
                requiresAuth: false,
            });
            return Array.isArray(data) ? data : [];
        },
        staleTime: 20_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    });
}