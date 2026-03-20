export type ResidenceStatus = "active" | "draft" | "paused" | "archived"

export interface ResidenceSummary {
  id: string
  name: string
  slug: string
  status: ResidenceStatus
}
