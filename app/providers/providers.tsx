'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from 'providers/ToastProvider';

function makeQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                refetchOnWindowFocus: true,
                refetchOnReconnect: true,
            },
        },
    });
}

export function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = React.useState(makeQueryClient);

    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <ToastProvider theme="light" />
                {children}
            </AuthProvider>
        </QueryClientProvider>
    );
}