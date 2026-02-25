import {
    QueryClient,
    defaultShouldDehydrateQuery,
    isServer,
} from '@tanstack/react-query';

export function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Prevent immediate client refetch after hydration
                staleTime: 60 * 1000,
                retry: 1,
                refetchOnWindowFocus: true,
                refetchOnReconnect: true,
            },
            dehydrate: {
                // Optional: include pending queries in dehydration (useful with streaming)
                shouldDehydrateQuery: (query) =>
                    defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
            },
        },
    });
}

// Optional helper if you want the "server new / client singleton" pattern:
let browserClient: QueryClient | undefined;

export function getQueryClient() {
    if (isServer) return makeQueryClient();
    if (!browserClient) browserClient = makeQueryClient();
    return browserClient;
}