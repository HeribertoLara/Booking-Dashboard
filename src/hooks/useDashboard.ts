"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchDashboard } from "@/services/api/dashboard"
import type { BackendDashboardData } from "@/types/dashboard"

export function useDashboard() {
  return useQuery<BackendDashboardData>({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    staleTime: 60 * 1000,   // 1 minuto
    refetchInterval: 2 * 60 * 1000,  // refresca cada 2 min en background
  })
}
