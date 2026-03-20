import { describe, it, expect } from "vitest"
import { fixtureDashboard } from "../fixtures"
import { MOCK_TODAY_ACTIVITY, MOCK_ALERTS } from "@/mocks/dashboard"

// ---------------------------------------------------------------------------
// KPI derivation
// ---------------------------------------------------------------------------
describe("Dashboard KPI derivation", () => {
  it("should sum active + draft + paused for totalProperties", () => {
    const data = fixtureDashboard()
    const total = data.residences.active + data.residences.draft + data.residences.paused
    expect(total).toBe(11)
  })

  it("should not count archived residences as active properties", () => {
    const data = fixtureDashboard({ residences: { active: 5, draft: 0, paused: 0, archived: 3 } })
    const total = data.residences.active + data.residences.draft + data.residences.paused
    expect(total).toBe(5)
  })

  it("should return confirmed bookings count", () => {
    const data = fixtureDashboard()
    expect(data.bookings.confirmed).toBe(12)
  })

  it("should return revenue as number", () => {
    const data = fixtureDashboard()
    expect(typeof data.revenue.confirmed_total_usd).toBe("number")
  })

  it("should handle zero revenue", () => {
    const data = fixtureDashboard({ revenue: { confirmed_total_usd: 0 } })
    expect(data.revenue.confirmed_total_usd).toBe(0)
  })
})

// ---------------------------------------------------------------------------
// Today Activity
// ---------------------------------------------------------------------------
describe("Today Activity", () => {
  it("should contain only checkin or checkout types", () => {
    MOCK_TODAY_ACTIVITY.forEach((item) => {
      expect(["checkin", "checkout"]).toContain(item.type)
    })
  })

  it("should be sortable by time ascending", () => {
    const sorted = [...MOCK_TODAY_ACTIVITY].sort((a, b) => a.time.localeCompare(b.time))
    expect(sorted[0].time <= sorted[sorted.length - 1].time).toBe(true)
  })

  it("each item should have propertyName and guestName", () => {
    MOCK_TODAY_ACTIVITY.forEach((item) => {
      expect(item.propertyName).toBeTruthy()
      expect(item.guestName).toBeTruthy()
    })
  })
})

// ---------------------------------------------------------------------------
// Alerts severity
// ---------------------------------------------------------------------------
describe("Dashboard Alerts", () => {
  it("should only contain valid severity levels", () => {
    MOCK_ALERTS.forEach((alert) => {
      expect(["warning", "error"]).toContain(alert.severity)
    })
  })

  it("should only contain valid alert types", () => {
    MOCK_ALERTS.forEach((alert) => {
      expect(["payment", "cleaning", "maintenance", "system"]).toContain(alert.type)
    })
  })

  it("should have at least one error-severity alert in mock", () => {
    const errors = MOCK_ALERTS.filter((a) => a.severity === "error")
    expect(errors.length).toBeGreaterThan(0)
  })

  it("each alert should have a message", () => {
    MOCK_ALERTS.forEach((alert) => {
      expect(alert.message).toBeTruthy()
    })
  })
})
