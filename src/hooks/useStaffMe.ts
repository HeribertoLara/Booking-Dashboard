"use client"

import { useQuery } from "@tanstack/react-query"
import { staffMe } from "@/services/api/auth"
import type { StaffUser } from "@/types/auth"

export function useStaffMe() {
  return useQuery<StaffUser>({
    queryKey: ["staff-me"],
    queryFn: staffMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}
