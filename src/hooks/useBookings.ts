"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchBookings } from "@/services/api/bookings"
import type { BookingFilters, PaginatedBookings } from "@/types/bookings"

export function useBookings(filters: BookingFilters = {}) {
  return useQuery<PaginatedBookings>({
    queryKey: ["bookings", filters],
    queryFn: () => fetchBookings(filters),
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev,
  })
}
