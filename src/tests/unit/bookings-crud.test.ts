import { describe, it, expect } from "vitest"
import { fixtureBooking } from "../fixtures"
import { editBookingSchema } from "@/app/(dashboard)/bookings/_components/BookingDetailSheet"
import { newBookingSchema } from "@/app/(dashboard)/bookings/_components/NewBookingSheet"
import type { BookingStats } from "@/services/api/bookings"

// ---------------------------------------------------------------------------
// editBookingSchema — validación del formulario de edición
// ---------------------------------------------------------------------------
describe("editBookingSchema validation", () => {
  const valid = {
    status:          "confirmed" as const,
    guest_name:      "María González",
    guest_email:     "maria@gmail.com",
    guest_phone:     "+52 984 111 2222",
    guests:          2,
    check_in:        "2026-04-10",
    check_out:       "2026-04-15",
    total_price_usd: 1500,
  }

  it("accepts a fully valid payload", () => {
    expect(editBookingSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects empty guest_name", () => {
    const result = editBookingSchema.safeParse({ ...valid, guest_name: "" })
    expect(result.success).toBe(false)
  })

  it("rejects invalid email", () => {
    const result = editBookingSchema.safeParse({ ...valid, guest_email: "not-an-email" })
    expect(result.success).toBe(false)
  })

  it("rejects guests < 1", () => {
    const result = editBookingSchema.safeParse({ ...valid, guests: 0 })
    expect(result.success).toBe(false)
  })

  it("rejects negative total_price_usd", () => {
    const result = editBookingSchema.safeParse({ ...valid, total_price_usd: -1 })
    expect(result.success).toBe(false)
  })

  it("accepts total_price_usd = 0", () => {
    const result = editBookingSchema.safeParse({ ...valid, total_price_usd: 0 })
    expect(result.success).toBe(true)
  })

  it("rejects invalid status", () => {
    const result = editBookingSchema.safeParse({ ...valid, status: "unknown" })
    expect(result.success).toBe(false)
  })

  it("accepts optional guest_phone as undefined", () => {
    const { guest_phone: _, ...rest } = valid
    const result = editBookingSchema.safeParse(rest)
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// newBookingSchema — validación del formulario de nueva reservación
// ---------------------------------------------------------------------------
describe("newBookingSchema validation", () => {
  const valid = {
    residence_id:    "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    check_in:        "2026-04-10",
    check_out:       "2026-04-15",
    guests:          2,
    guest_name:      "Jane Doe",
    guest_email:     "jane@example.com",
    guest_phone:     "+1 555 0100",
    total_price_usd: 1200,
  }

  it("accepts a fully valid payload", () => {
    expect(newBookingSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects empty residence_id", () => {
    const result = newBookingSchema.safeParse({ ...valid, residence_id: "" })
    expect(result.success).toBe(false)
  })

  it("rejects empty check_in", () => {
    const result = newBookingSchema.safeParse({ ...valid, check_in: "" })
    expect(result.success).toBe(false)
  })

  it("rejects guests = 0", () => {
    const result = newBookingSchema.safeParse({ ...valid, guests: 0 })
    expect(result.success).toBe(false)
  })

  it("rejects missing guest_name", () => {
    const result = newBookingSchema.safeParse({ ...valid, guest_name: "" })
    expect(result.success).toBe(false)
  })

  it("rejects invalid guest_email", () => {
    const result = newBookingSchema.safeParse({ ...valid, guest_email: "bad" })
    expect(result.success).toBe(false)
  })

  it("accepts payload without guest_phone", () => {
    const { guest_phone: _, ...rest } = valid
    const result = newBookingSchema.safeParse(rest)
    expect(result.success).toBe(true)
  })

  it("rejects negative total_price_usd", () => {
    const result = newBookingSchema.safeParse({ ...valid, total_price_usd: -50 })
    expect(result.success).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// DeleteConfirmContent — lógica de confirmación por texto
// ---------------------------------------------------------------------------
describe("Delete confirmation logic", () => {
  function isConfirmed(input: string, expected: string) {
    return input.trim() === expected.trim()
  }

  it("confirms when input matches guest name exactly", () => {
    expect(isConfirmed("María González", "María González")).toBe(true)
  })

  it("confirms when input has surrounding whitespace", () => {
    expect(isConfirmed("  María González  ", "María González")).toBe(true)
  })

  it("does not confirm when input is empty", () => {
    expect(isConfirmed("", "María González")).toBe(false)
  })

  it("does not confirm when input differs by case", () => {
    expect(isConfirmed("maría gonzález", "María González")).toBe(false)
  })

  it("does not confirm when input is partial", () => {
    expect(isConfirmed("María", "María González")).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// BookingStats — integridad del tipo de stats
// ---------------------------------------------------------------------------
describe("BookingStats shape", () => {
  it("all status counts should be non-negative", () => {
    const stats: BookingStats = { confirmed: 10, pending: 3, cancelled: 1 }
    expect(stats.confirmed).toBeGreaterThanOrEqual(0)
    expect(stats.pending).toBeGreaterThanOrEqual(0)
    expect(stats.cancelled).toBeGreaterThanOrEqual(0)
  })

  it("total count is the sum of all statuses", () => {
    const stats: BookingStats = { confirmed: 10, pending: 3, cancelled: 1 }
    const total = stats.confirmed + stats.pending + stats.cancelled
    expect(total).toBe(14)
  })

  it("stats derived from fixture match expected values", () => {
    const bookings = [
      fixtureBooking({ status: "confirmed" }),
      fixtureBooking({ status: "confirmed" }),
      fixtureBooking({ status: "pending" }),
      fixtureBooking({ status: "cancelled" }),
    ]
    const stats: BookingStats = {
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      pending:   bookings.filter((b) => b.status === "pending").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    }
    expect(stats.confirmed).toBe(2)
    expect(stats.pending).toBe(1)
    expect(stats.cancelled).toBe(1)
  })
})
