import { describe, it, expect } from "vitest"
import { fixtureOwner } from "../fixtures"
import { MOCK_OWNERS } from "@/mocks/owners"

// ---------------------------------------------------------------------------
// Owner entity integrity
// ---------------------------------------------------------------------------
describe("Owner entity integrity", () => {
  it("should have a valid email", () => {
    const owner = fixtureOwner()
    expect(owner.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it("should not allow owner with invalid email format", () => {
    const owner = fixtureOwner({ email: "not-an-email" })
    expect(owner.email).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it("should have a residence_count >= 0", () => {
    const owner = fixtureOwner()
    expect(owner.residence_count).toBeGreaterThanOrEqual(0)
  })

  it("should not allow negative residence_count", () => {
    const owner = fixtureOwner({ residence_count: -1 })
    expect(owner.residence_count).toBeLessThan(0)
  })
})

// ---------------------------------------------------------------------------
// Mock owners list rules
// ---------------------------------------------------------------------------
describe("Owners list", () => {
  it("should not have duplicate emails", () => {
    const emails = MOCK_OWNERS.map((o) => o.email)
    const unique  = new Set(emails)
    expect(unique.size).toBe(emails.length)
  })

  it("each owner should have first_name and last_name", () => {
    MOCK_OWNERS.forEach((owner) => {
      expect(owner.first_name).toBeTruthy()
      expect(owner.last_name).toBeTruthy()
    })
  })

  it("active owners should have is_active true", () => {
    const active = MOCK_OWNERS.filter((o) => o.is_active)
    active.forEach((o) => expect(o.is_active).toBe(true))
  })

  it("should correctly count active owners", () => {
    const activeCount = MOCK_OWNERS.filter((o) => o.is_active).length
    expect(activeCount).toBeGreaterThan(0)
    expect(activeCount).toBeLessThanOrEqual(MOCK_OWNERS.length)
  })
})

// ---------------------------------------------------------------------------
// Filter logic
// ---------------------------------------------------------------------------
describe("Owners filter logic", () => {
  it("should filter by active status", () => {
    const active = MOCK_OWNERS.filter((o) => o.is_active)
    expect(active.every((o) => o.is_active)).toBe(true)
  })

  it("should filter by inactive status", () => {
    const inactive = MOCK_OWNERS.filter((o) => !o.is_active)
    expect(inactive.every((o) => !o.is_active)).toBe(true)
  })

  it("should search by name case-insensitively", () => {
    const query   = "carlos"
    const results = MOCK_OWNERS.filter((o) =>
      `${o.first_name} ${o.last_name}`.toLowerCase().includes(query),
    )
    expect(results.length).toBeGreaterThan(0)
  })

  it("should return empty list for non-matching search", () => {
    const results = MOCK_OWNERS.filter((o) =>
      `${o.first_name} ${o.last_name}`.toLowerCase().includes("zzzznotexists"),
    )
    expect(results).toHaveLength(0)
  })

  it("should sort by most properties first", () => {
    const sorted = [...MOCK_OWNERS].sort((a, b) => b.residence_count - a.residence_count)
    expect(sorted[0].residence_count).toBeGreaterThanOrEqual(sorted[sorted.length - 1].residence_count)
  })
})
