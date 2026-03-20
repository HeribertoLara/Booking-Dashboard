import { apiFetch } from "@/lib/api"
import type {
  BookingRequest,
  BookingRequestFilters,
  PaginatedBookingRequests,
} from "@/types/booking-requests"

export async function fetchBookingRequests(
  filters: BookingRequestFilters = {}
): Promise<PaginatedBookingRequests> {
  const params = new URLSearchParams()
  if (filters.status)        params.set("status",        filters.status)
  if (filters.residence_id)  params.set("residence_id",  filters.residence_id)
  if (filters.email)         params.set("email",         filters.email)
  if (filters.check_in_from) params.set("check_in_from", filters.check_in_from)
  if (filters.check_in_to)   params.set("check_in_to",   filters.check_in_to)
  if (filters.page && filters.page > 1) params.set("page", String(filters.page))
  const qs = params.toString()
  return apiFetch<PaginatedBookingRequests>(`/internal/booking-requests/${qs ? `?${qs}` : ""}`)
}

export async function fetchBookingRequestDetail(id: string): Promise<BookingRequest> {
  return apiFetch<BookingRequest>(`/internal/booking-requests/${id}/`)
}

export async function cancelBookingRequest(id: string): Promise<{
  id: string
  status: string
  linked_booking_status: string | null
}> {
  return apiFetch(`/internal/booking-requests/${id}/cancel/`, { method: "POST" })
}
