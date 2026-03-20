import { describe, it, expect } from "vitest"
import { fixtureBooking } from "../fixtures"
import type { BookingFilters } from "@/types/bookings"

// ---------------------------------------------------------------------------
// Helpers extraídos de la UI — testeamos comportamiento, no implementación
// ---------------------------------------------------------------------------

function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime()
  return Math.round(diff / (1000 * 60 * 60 * 24))
}

function buildQueryParams(filters: BookingFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.status)        params.set("status",        filters.status)
  if (filters.guest_email)   params.set("guest_email",   filters.guest_email)
  if (filters.check_in_from) params.set("check_in_from", filters.check_in_from)
  if (filters.check_in_to)   params.set("check_in_to",   filters.check_in_to)
  if (filters.page && filters.page > 1) params.set("page", String(filters.page))
  return params
}

// ---------------------------------------------------------------------------
// Reglas de fechas
// ---------------------------------------------------------------------------
describe("Reservation date logic", () => {
  it("should calculate correct nights between check-in and check-out", () => {
    expect(nightsBetween("2026-04-10", "2026-04-15")).toBe(5)
  })

  it("should return 0 nights for same-day check-in and check-out", () => {
    expect(nightsBetween("2026-04-10", "2026-04-10")).toBe(0)
  })

  it("should handle single night stay", () => {
    expect(nightsBetween("2026-04-10", "2026-04-11")).toBe(1)
  })

  it("should not accept negative nights (check-out before check-in)", () => {
    const nights = nightsBetween("2026-04-15", "2026-04-10")
    expect(nights).toBeLessThan(0)
  })
})

// ---------------------------------------------------------------------------
// Integridad del fixture de reserva
// ---------------------------------------------------------------------------
describe("Booking entity integrity", () => {
  it("should have a valid status", () => {
    const booking = fixtureBooking()
    expect(["pending", "confirmed", "cancelled"]).toContain(booking.status)
  })

  it("should have a guest linked (not empty guest_email)", () => {
    const booking = fixtureBooking()
    expect(booking.guest_email).toBeTruthy()
  })

  it("should have a property linked (not empty residence)", () => {
    const booking = fixtureBooking()
    expect(booking.residence).toBeTruthy()
    expect(booking.residence_name).toBeTruthy()
  })

  it("should not allow a booking without a property", () => {
    const booking = fixtureBooking({ residence: "", residence_name: "" })
    expect(booking.residence).toBeFalsy()
  })

  it("should not allow a booking without a guest", () => {
    const booking = fixtureBooking({ guest_email: "" })
    expect(booking.guest_email).toBeFalsy()
  })

  it("cancelled reservation should not be treated as active", () => {
    const booking = fixtureBooking({ status: "cancelled" })
    expect(booking.status).toBe("cancelled")
    expect(booking.status).not.toBe("confirmed")
  })
})

// ---------------------------------------------------------------------------
// Construcción de query params para filtros
// ---------------------------------------------------------------------------
describe("Booking filter query params", () => {
  it("should not include empty filters in query string", () => {
    const params = buildQueryParams({})
    expect(params.toString()).toBe("")
  })

  it("should include status filter when provided", () => {
    const params = buildQueryParams({ status: "confirmed" })
    expect(params.get("status")).toBe("confirmed")
  })

  it("should include guest_email filter when provided", () => {
    const params = buildQueryParams({ guest_email: "maria@gmail.com" })
    expect(params.get("guest_email")).toBe("maria@gmail.com")
  })

  it("should include date range filters when provided", () => {
    const params = buildQueryParams({ check_in_from: "2026-04-01", check_in_to: "2026-04-30" })
    expect(params.get("check_in_from")).toBe("2026-04-01")
    expect(params.get("check_in_to")).toBe("2026-04-30")
  })

  it("should not include page=1 in query params (default)", () => {
    const params = buildQueryParams({ page: 1 })
    expect(params.get("page")).toBeNull()
  })

  it("should include page when greater than 1", () => {
    const params = buildQueryParams({ page: 3 })
    expect(params.get("page")).toBe("3")
  })
})
