export type BookingRequestStatus = "submitted" | "cancelled"

export interface BookingRequest {
  id: string
  residence: string
  residence_name: string
  residence_slug: string
  linked_booking: string | null
  linked_booking_status: string | null
  check_in: string
  check_out: string
  guests: number
  first_name: string
  last_name: string
  email: string
  phone: string
  country: string | null
  special_notes: string
  residence_name_snapshot: string
  residence_image_url_snapshot: string | null
  residence_location_snapshot: string
  quoted_nights: number
  quoted_subtotal: string
  quoted_cleaning_fee: string
  quoted_service_fee: string
  quoted_total: string
  currency: string
  status: BookingRequestStatus
  created_at: string
  updated_at: string
}

export interface PaginatedBookingRequests {
  count: number
  next: string | null
  previous: string | null
  results: BookingRequest[]
}

export interface BookingRequestFilters {
  status?: BookingRequestStatus | ""
  residence_id?: string
  email?: string
  check_in_from?: string
  check_in_to?: string
  page?: number
}
