import type { Booking } from "@/types/bookings"
import type { Owner } from "@/types/owners"
import type { BackendDashboardData } from "@/types/dashboard"

export const fixtureOwner = (overrides: Partial<Owner> = {}): Owner => ({
  id: 1,
  username: "carlos.reyes",
  email: "carlos.reyes@gmail.com",
  first_name: "Carlos",
  last_name: "Reyes",
  is_active: true,
  date_joined: "2024-03-15T10:00:00Z",
  residence_count: 3,
  phone: "+52 984 123 4567",
  ...overrides,
})

export const fixtureBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: "550e8400-e29b-41d4-a716-446655440000",
  residence: "residence-uuid-1",
  residence_name: "Villa Coral",
  residence_slug: "villa-coral-tulum",
  check_in: "2026-04-10",
  check_out: "2026-04-15",
  guests: 2,
  guest_name: "María González",
  guest_email: "maria@gmail.com",
  guest_phone: "+52 984 111 2222",
  total_price_usd: 1500,
  status: "confirmed",
  created_at: "2026-03-01T10:00:00Z",
  updated_at: "2026-03-01T10:00:00Z",
  ...overrides,
})

export const fixtureDashboard = (overrides: Partial<BackendDashboardData> = {}): BackendDashboardData => ({
  bookings: { pending: 3, confirmed: 12, cancelled: 2 },
  booking_requests: { submitted: 5, cancelled: 1, total: 6 },
  revenue: { confirmed_total_usd: 18500 },
  residences: { active: 8, draft: 2, paused: 1, archived: 0 },
  recent_requests: [],
  ...overrides,
})
