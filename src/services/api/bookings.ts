import { apiFetch } from "@/lib/api"
import type { Booking, BookingFilters, BookingCreatePayload, BookingUpdatePayload, PaginatedBookings } from "@/types/bookings"

export async function fetchBookings(filters: BookingFilters = {}): Promise<PaginatedBookings> {
  const params = new URLSearchParams()

  if (filters.status)        params.set("status",         filters.status)
  if (filters.guest_email)   params.set("guest_email",    filters.guest_email)
  if (filters.search)        params.set("search",         filters.search)
  if (filters.check_in_from) params.set("check_in_from",  filters.check_in_from)
  if (filters.check_in_to)   params.set("check_in_to",    filters.check_in_to)
  if (filters.page && filters.page > 1) params.set("page", String(filters.page))

  const query = params.toString()
  return apiFetch<PaginatedBookings>(`/internal/bookings/${query ? `?${query}` : ""}`)
}

export async function fetchBookingDetail(id: string): Promise<Booking> {
  return apiFetch<Booking>(`/internal/bookings/${id}/`)
}

export async function createBooking(payload: BookingCreatePayload): Promise<Booking> {
  return apiFetch<Booking>("/bookings/", {
    method: "POST",
    body:   JSON.stringify(payload),
  })
}

export async function updateBooking(id: string, payload: BookingUpdatePayload): Promise<Booking> {
  return apiFetch<Booking>(`/internal/bookings/${id}/`, {
    method: "PATCH",
    body:   JSON.stringify(payload),
  })
}

export async function deleteBooking(id: string): Promise<void> {
  return apiFetch<void>(`/internal/bookings/${id}/`, { method: "DELETE" })
}

export interface BookingStats {
  confirmed: number
  pending:   number
  cancelled: number
}

export async function fetchBookingStats(
  filters: Pick<BookingFilters, "search" | "check_in_from" | "check_in_to"> = {}
): Promise<BookingStats> {
  const params = new URLSearchParams()
  if (filters.search)        params.set("search",         filters.search)
  if (filters.check_in_from) params.set("check_in_from",  filters.check_in_from)
  if (filters.check_in_to)   params.set("check_in_to",    filters.check_in_to)
  const query = params.toString()
  return apiFetch<BookingStats>(`/internal/bookings/stats/${query ? `?${query}` : ""}`)
}

export async function fetchAllBookings(filters: Omit<BookingFilters, "page"> = {}): Promise<Booking[]> {
  const all: Booking[] = []
  let page = 1

  while (true) {
    const data = await fetchBookings({ ...filters, page })
    all.push(...data.results)
    if (!data.next) break
    page++
  }

  return all
}
