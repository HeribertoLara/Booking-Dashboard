import type { TodayActivity, Alert, RevenuePoint } from "@/types/dashboard"

// ---------------------------------------------------------------------------
// Revenue últimos 30 días — mock hasta que exista endpoint de breakdown
// ---------------------------------------------------------------------------
export const MOCK_REVENUE_CHART: RevenuePoint[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() - (29 - i))
  const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  // valores realistas con variación
  const base   = 3500
  const jitter = Math.sin(i * 0.8) * 1200 + Math.cos(i * 1.3) * 800
  const spike  = i === 12 || i === 25 ? 2800 : 0
  return { date: label, amount: Math.max(0, Math.round(base + jitter + spike)) }
})

// ---------------------------------------------------------------------------
// Today Activity — mock hasta que exista endpoint de operaciones del día
// ---------------------------------------------------------------------------
export const MOCK_TODAY_ACTIVITY: TodayActivity[] = [
  {
    id: "ta-1",
    type: "checkin",
    propertyName: "Villa Coral — Tulum",
    guestName: "María González",
    time: "14:00",
  },
  {
    id: "ta-2",
    type: "checkout",
    propertyName: "Casa Azul — Playa del Carmen",
    guestName: "James Wilson",
    time: "11:00",
  },
  {
    id: "ta-3",
    type: "checkin",
    propertyName: "Penthouse Mar — Cancún",
    guestName: "Sofía Ramírez",
    time: "16:00",
  },
  {
    id: "ta-4",
    type: "checkout",
    propertyName: "Bungalow Palms — Akumal",
    guestName: "Erik Müller",
    time: "10:30",
  },
]

// ---------------------------------------------------------------------------
// Alerts — mock hasta que exista endpoint de alertas operativas
// ---------------------------------------------------------------------------
export const MOCK_ALERTS: Alert[] = [
  {
    id: "al-1",
    type: "payment",
    severity: "error",
    message: "Payment failed for booking #B-0029 — Villa Coral",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "al-2",
    type: "cleaning",
    severity: "warning",
    message: "Cleaning not confirmed for Casa Azul (check-out at 11:00)",
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "al-3",
    type: "maintenance",
    severity: "warning",
    message: "AC reported as faulty — Penthouse Mar #302",
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
]
