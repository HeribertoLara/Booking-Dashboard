// ---------------------------------------------------------------------------
// Tipos que vienen del backend GET /api/internal/dashboard/
// ---------------------------------------------------------------------------

export interface BookingRequestSummary {
  id: string
  residence_name: string
  residence_slug: string
  first_name: string
  last_name: string
  email: string
  check_in: string
  check_out: string
  quoted_total: number | null
  currency: string
  status: "submitted" | "cancelled"
  created_at: string
}

export interface BackendDashboardData {
  bookings: {
    pending: number
    confirmed: number
    cancelled: number
  }
  booking_requests: {
    submitted: number
    cancelled: number
    total: number
  }
  revenue: {
    confirmed_total_usd: number
  }
  residences: {
    active: number
    draft: number
    paused: number
    archived: number
  }
  recent_requests: BookingRequestSummary[]
}

// ---------------------------------------------------------------------------
// Tipos de UI (derivados o mockeados)
// ---------------------------------------------------------------------------

export interface DashboardKPIs {
  totalProperties: number
  totalOwners: number
  activeReservationsToday: number
  revenueMonth: number
}

export interface TodayActivity {
  id: string
  type: "checkin" | "checkout"
  propertyName: string
  guestName: string
  time: string
}

export interface Alert {
  id: string
  type: "payment" | "cleaning" | "maintenance" | "system"
  severity: "warning" | "error"
  message: string
  createdAt: string
}

export interface RevenuePoint {
  date: string
  amount: number
}
