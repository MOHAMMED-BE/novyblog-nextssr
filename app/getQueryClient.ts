import { QueryClient, defaultShouldDehydrateQuery, isServer } from '@tanstack/react-query'

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // SSR: prevent immediate refetch on mount
                staleTime: 60_000,
            },
            dehydrate: {
                // helpful if you ever prefetch without awaiting (or use suspense patterns)
                shouldDehydrateQuery: (q) =>
                    defaultShouldDehydrateQuery(q) || q.state.status === 'pending',
            },
        },
    })
}

let browserQueryClient: QueryClient | undefined

export function getQueryClient() {
    if (isServer) return makeQueryClient()
    if (!browserQueryClient) browserQueryClient = makeQueryClient()
    return browserQueryClient
}