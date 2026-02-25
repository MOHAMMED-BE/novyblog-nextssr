'use client'

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Article, ArticleFilters } from '@/types/article'
import { apiClient } from '@/shared/api/api.client'
import { articlesInfiniteOptions } from '../articles.queries'
import { ArticleComment, CreateCommentPayload } from '../article-comments.types'
import {
    articleBySlugOptionsSSR,
    articleCommentsOptionsSSR,
} from '@/features/articles/article-details.queries';
import { apiCall } from '@/shared/api/apiCall'


export const useArticles = (size: number = 10, filters: ArticleFilters = {}) => {
    return useInfiniteQuery(articlesInfiniteOptions(apiClient, size, filters))
}


// ✅ SSR-friendly: matches the same queryKey used during server prefetch
export const useArticleBySlug = (slug?: string) => {
    return useQuery<Article | null, Error>({
        ...(slug
            ? articleBySlugOptionsSSR(apiClient, slug)
            : {
                queryKey: ['article-by-slug', 'missing'] as const,
                queryFn: async () => null,
            }),
        enabled: typeof slug === 'string' && slug.length > 0,
    });
};

// ✅ SSR-friendly: reads the dehydrated comments when articleId is known
export const useArticleComments = (articleId?: number) => {
    return useQuery<ArticleComment[], Error>({
        ...(typeof articleId === 'number' && articleId > 0
            ? articleCommentsOptionsSSR(apiClient, articleId)
            : {
                queryKey: ['article-comments', 0] as const,
                queryFn: async () => [],
            }),
        enabled: typeof articleId === 'number' && articleId > 0,
    });
};

export const useCreateArticleComment = (articleId?: number) => {
    const qc = useQueryClient();

    return useMutation<ArticleComment | undefined, Error, CreateCommentPayload>({
        mutationKey: ['article-comments-create', articleId],
        mutationFn: async (payload) => {
            if (!articleId) throw new Error('articleId is missing');

            const data = await apiCall<ArticleComment>(apiClient, {
                url: `/articles/${articleId}/comments`,
                method: 'POST',
                data: payload,
                requiresAuth: true,
            });

            return data;
        },
        onSuccess: async () => {
            if (!articleId) return;
            await qc.invalidateQueries({ queryKey: ['article-comments'] });
        },
    });
};