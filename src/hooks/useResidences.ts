import { useQuery } from "@tanstack/react-query"
import { fetchResidences } from "@/services/api/residences"

export function useResidences() {
  return useQuery({
    queryKey: ["residences"],
    queryFn:  fetchResidences,
    staleTime: 5 * 60 * 1000,
  })
}
