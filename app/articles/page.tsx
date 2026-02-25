import * as React from 'react';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { ArticleFilters } from '@/types/article';
import { apiServer } from '@/shared/api/api.server';
import { articlesInfiniteOptions } from '@/features/articles/articles.queries';
import { categoriesOptions } from '@/features/categories/categories.queries';
import ArticlesPageClient from '@/features/articles/pages/ArticlesPageClient';
import { getQueryClient } from 'getQueryClient';

const PAGE_SIZE = 5;

type SearchParams = Record<string, string | string[] | undefined>;

function pick(v: string | string[] | undefined): string | undefined {
    return typeof v === 'string' && v.trim() ? v : undefined;
}

function filtersFromSearchParams(sp: SearchParams): ArticleFilters {
    return {
        name: pick(sp.name),
        keywords: pick(sp.keywords),
        categoryName: pick(sp.categoryName),
        // slug/status usually not needed for the listing URL
    };
}

export default async function ArticlesPage({ searchParams }: { searchParams: SearchParams }) {
    const queryClient = getQueryClient();

    const initialApplied: ArticleFilters = filtersFromSearchParams(searchParams);

    const finalFilters: ArticleFilters = {
        ...initialApplied,
        status: 'PUBLISHED',
    };

    await Promise.all([
        queryClient.prefetchQuery(categoriesOptions(apiServer, 0, 100)),
        queryClient.prefetchInfiniteQuery(articlesInfiniteOptions(apiServer, PAGE_SIZE, finalFilters)),
    ]);

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <ArticlesPageClient initialFilters={initialApplied} pageSize={PAGE_SIZE} />
        </HydrationBoundary>
    );
}