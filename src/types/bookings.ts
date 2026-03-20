export type BookingStatus = "pending" | "confirmed" | "cancelled"

export interface Booking {
  id: string
  residence: string
  residence_name: string
  residence_slug: string
  check_in: string
  check_out: string
  guests: number
  guest_name: string
  guest_email: string
  guest_phone: string
  total_price_usd: number | null
  status: BookingStatus
  special_notes: string | null
  created_at: string
  updated_at: string
}

export interface PaginatedBookings {
  count: number
  next: string | null
  previous: string | null
  results: Booking[]
}

export interface BookingUpdatePayload {
  check_in?: string
  check_out?: string
  guests?: number
  guest_name?: string
  guest_email?: string
  guest_phone?: string
  total_price_usd?: number
  status?: BookingStatus
}

export interface BookingCreatePayload {
  residence_id: string
  check_in: string
  check_out: string
  guests: number
  guest_name: string
  guest_email: string
  guest_phone?: string
  total_price_usd: number
}

export interface BookingFilters {
  status?: BookingStatus | ""
  guest_email?: string
  search?: string
  check_in_from?: string
  check_in_to?: string
  page?: number
}
