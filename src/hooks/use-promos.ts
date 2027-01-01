import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  commitPromotionsToGitHub,
  fetchAdminPromotionsWithSha,
  fetchPublicPromotions,
  loadSavedIds,
  toggleSavedId,
} from '@/lib/markdown-db'
import type { Promotion } from '@/types/promo'

export const PROMOS_QUERY_KEY = ['promotions'] as const
export const ADMIN_DB_QUERY_KEY = ['admin-promotions-sha'] as const
export const SAVED_QUERY_KEY = ['saved-promos'] as const

export function usePromotions() {
  return useQuery({
    queryKey: PROMOS_QUERY_KEY,
    queryFn: fetchPublicPromotions,
    staleTime: 60_000,
    retry: 1,
  })
}

export function useAdminPromotions(token: string) {
  return useQuery({
    queryKey: [...ADMIN_DB_QUERY_KEY, token],
    queryFn: () => fetchAdminPromotionsWithSha(token),
    enabled: Boolean(token),
    staleTime: 0,
    retry: false,
  })
}

export function useCommitPromotions(token: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      promotions,
      sha,
      message,
    }: {
      promotions: Promotion[]
      sha: string
      message: string
    }) => commitPromotionsToGitHub({ token, promotions, sha, message }),
    onSuccess: (result) => {
      queryClient.setQueryData(PROMOS_QUERY_KEY, result.promotions)
      queryClient.setQueryData([...ADMIN_DB_QUERY_KEY, token], {
        promotions: result.promotions,
        sha: result.sha,
        markdown: '',
      })
    },
  })
}

export function useSavedIds() {
  return useQuery({
    queryKey: SAVED_QUERY_KEY,
    queryFn: async () => loadSavedIds(),
    staleTime: Infinity,
  })
}

export function useToggleSaved() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => toggleSavedId(id),
    onSuccess: (nextIds) => {
      queryClient.setQueryData(SAVED_QUERY_KEY, nextIds)
    },
  })
}
