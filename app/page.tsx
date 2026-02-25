import React from 'react'
import { HydrationBoundary, dehydrate } from '@tanstack/react-query'
import { apiServer } from '@/shared/api/api.server'
import { categoriesOptions } from '@/features/categories/categories.queries'
import { articlesInfiniteOptions } from '@/features/articles/articles.queries'
import HomeClient from '@/components/home/HomeClient'
import { getQueryClient } from 'getQueryClient'

export default async function Page() {
  const queryClient = getQueryClient()

  // Prefetch everything the home page needs
  await Promise.all([
    queryClient.prefetchQuery(categoriesOptions(apiServer, 0, 8)),
    queryClient.prefetchInfiniteQuery(articlesInfiniteOptions(apiServer, 3, {})),   // Hero
    queryClient.prefetchInfiniteQuery(articlesInfiniteOptions(apiServer, 10, {})),  // Latest list
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeClient />
    </HydrationBoundary>
  )
}