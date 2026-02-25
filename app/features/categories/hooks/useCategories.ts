'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/api.client'
import { categoriesOptions } from '../categories.queries'

export const useCategories = (page: number = 0, size: number = 10) => {
    return useQuery(categoriesOptions(apiClient, page, size))
}