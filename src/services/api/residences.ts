import { apiFetch } from "@/lib/api"
import type { ResidenceSummary } from "@/types/residences"

export async function fetchResidences(): Promise<ResidenceSummary[]> {
  // Returns all residences; we filter to active ones client-side for the booking form
  const data = await apiFetch<{ results?: ResidenceSummary[] } | ResidenceSummary[]>(
    "/internal/residences/"
  )
  // The endpoint may return a paginated object or a plain array
  if (Array.isArray(data)) return data
  return (data as { results?: ResidenceSummary[] }).results ?? []
}
