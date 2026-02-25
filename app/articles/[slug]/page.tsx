import * as React from 'react';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { Article } from '@/types/article';
import { apiServer } from '@/shared/api/api.server';
import {
    articleBySlugOptionsSSR,
    articleCommentsOptionsSSR,
} from '@/features/articles/article-details.queries';
import ArticleDetailsPageClient from '@/features/articles/pages/ArticleDetailsPageClient';
import { getQueryClient } from 'getQueryClient';

type PageProps = {
    params: Promise<{ slug: string }>;
};

export default async function Page({ params }: PageProps) {
    const { slug } = await params;
    const safeSlug = typeof slug === 'string' ? slug : '';

    const queryClient = getQueryClient();

    let article: Article | null = null;

    try {
        // fetchQuery so we can read article.id and optionally prefetch comments
        article = await queryClient.fetchQuery(articleBySlugOptionsSSR(apiServer, safeSlug));
    } catch {
        // If SSR fetch fails, client will handle loading/error via hooks
    }

    if (article?.id) {
        await queryClient.prefetchQuery(articleCommentsOptionsSSR(apiServer, article.id));
    }

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <ArticleDetailsPageClient slug={safeSlug} />
        </HydrationBoundary>
    );
}