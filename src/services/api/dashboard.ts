import { apiFetch } from "@/lib/api"
import type { BackendDashboardData } from "@/types/dashboard"

export async function fetchDashboard(): Promise<BackendDashboardData> {
  return apiFetch<BackendDashboardData>("/internal/dashboard/")
}
