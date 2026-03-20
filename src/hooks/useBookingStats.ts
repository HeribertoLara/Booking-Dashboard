import { useQuery } from "@tanstack/react-query"
import { fetchBookingStats, type BookingStats } from "@/services/api/bookings"
import type { BookingFilters } from "@/types/bookings"

export function useBookingStats(
  filters: Pick<BookingFilters, "search" | "check_in_from" | "check_in_to"> = {}
) {
  return useQuery<BookingStats>({
    queryKey: ["bookings-stats", filters],
    queryFn:  () => fetchBookingStats(filters),
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev,
  })
}
