import { useQuery } from "@tanstack/react-query"
import { fetchBookingRequests } from "@/services/api/booking-requests"
import type { BookingRequestFilters } from "@/types/booking-requests"

export function useBookingRequests(filters: BookingRequestFilters = {}) {
  return useQuery({
    queryKey: ["booking-requests", filters],
    queryFn:  () => fetchBookingRequests(filters),
    staleTime: 30_000,
  })
}
