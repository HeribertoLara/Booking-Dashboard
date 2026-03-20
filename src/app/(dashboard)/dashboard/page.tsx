"use client"

import { useState, useEffect } from "react"
import {
  Building2,
  UserCog,
  CalendarCheck,
  DollarSign,
  LogIn,
  LogOut,
  AlertTriangle,
  AlertCircle,
  Clock,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useDashboard } from "@/hooks/useDashboard"
import { MOCK_REVENUE_CHART, MOCK_TODAY_ACTIVITY, MOCK_ALERTS } from "@/mocks/dashboard"
import type { RevenuePoint, TodayActivity, Alert, BookingRequestSummary } from "@/types/dashboard"

// ---------------------------------------------------------------------------
// Revenue bar chart — SVG puro, sin dependencias externas
// ---------------------------------------------------------------------------
function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const max     = Math.max(...data.map((d) => d.amount), 1)
  const barW    = 100 / data.length
  const visibleLabels = [0, 9, 19, 29]

  return (
    <div className="relative h-44 w-full select-none">
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="h-full w-full">
        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1="0" y1={60 - ratio * 52}
            x2="100" y2={60 - ratio * 52}
            stroke="#e2e8f0" strokeWidth="0.3"
          />
        ))}
        {/* Bars */}
        {data.map((point, i) => {
          const h = (point.amount / max) * 52
          return (
            <rect
              key={i}
              x={i * barW + barW * 0.15}
              y={60 - h}
              width={barW * 0.7}
              height={h}
              rx="0.5"
              fill="#2563EB"
              fillOpacity={0.75}
            />
          )
        })}
      </svg>
      {/* X-axis labels */}
      <div className="flex justify-between px-0 mt-1">
        {data.map((point, i) =>
          visibleLabels.includes(i) ? (
            <span key={i} className="text-[10px] text-slate-400">{point.date}</span>
          ) : null,
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// KPI Card
// ---------------------------------------------------------------------------
interface KpiCardProps {
  label: string
  value: string
  icon: React.ReactNode
  iconBg: string
  sub?: string
}

function KpiCard({ label, value, icon, iconBg, sub }: KpiCardProps) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="flex items-start gap-4 p-5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
          <p className="text-sm text-slate-500">{label}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Today Activity item
// ---------------------------------------------------------------------------
function ActivityItem({ item }: { item: TodayActivity }) {
  const isCheckin = item.type === "checkin"
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0">
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
          isCheckin ? "bg-blue-50" : "bg-slate-100"
        }`}
      >
        {isCheckin ? (
          <LogIn className="h-3.5 w-3.5 text-[#2563EB]" />
        ) : (
          <LogOut className="h-3.5 w-3.5 text-slate-500" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">{item.propertyName}</p>
        <p className="text-xs text-slate-500">{item.guestName}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1 text-xs text-slate-400">
        <Clock className="h-3 w-3" />
        {item.time}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Alert item
// ---------------------------------------------------------------------------
function useTimeAgo(iso: string) {
  const [label, setLabel] = useState("")
  useEffect(() => {
    const calc = () => {
      const diff = Date.now() - new Date(iso).getTime()
      const mins = Math.floor(diff / 60000)
      if (mins < 60) return `${mins}m ago`
      const hrs = Math.floor(mins / 60)
      if (hrs < 24) return `${hrs}h ago`
      return `${Math.floor(hrs / 24)}d ago`
    }
    setLabel(calc())
  }, [iso])
  return label
}

function AlertItem({ alert }: { alert: Alert }) {
  const isError = alert.severity === "error"
  const timeAgo = useTimeAgo(alert.createdAt)

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 ${
        isError
          ? "border-red-200 bg-red-50"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="mt-0.5 shrink-0">
        {isError ? (
          <AlertCircle className="h-4 w-4 text-[#EF4444]" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-800">{alert.message}</p>
      </div>
      <span className="shrink-0 text-xs text-slate-400">{timeAgo}</span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Recent request row
// ---------------------------------------------------------------------------
function RecentRequestRow({ req }: { req: BookingRequestSummary }) {
  const timeAgo = useTimeAgo(req.created_at)

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB]/10 text-xs font-semibold text-[#2563EB]">
        {req.first_name[0]}{req.last_name[0]}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">
          {req.first_name} {req.last_name}
        </p>
        <p className="truncate text-xs text-slate-500">{req.residence_name}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge
          className={
            req.status === "submitted"
              ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50"
              : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-100"
          }
        >
          {req.status}
        </Badge>
        <span className="text-[10px] text-slate-400">{timeAgo}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skeleton loader
// ---------------------------------------------------------------------------
function KpiSkeleton() {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="flex items-start gap-4 p-5">
        <div className="h-11 w-11 rounded-xl bg-slate-100 animate-pulse" />
        <div className="space-y-2">
          <div className="h-7 w-20 rounded bg-slate-100 animate-pulse" />
          <div className="h-4 w-28 rounded bg-slate-100 animate-pulse" />
        </div>
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function DashboardPage() {
  const { data, isLoading, isError } = useDashboard()

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  const revenueTotal = data
    ? `$${(data.revenue.confirmed_total_usd / 1000).toFixed(1)}k`
    : "—"

  const totalProperties = data
    ? data.residences.active + data.residences.draft + data.residences.paused
    : 0

  const confirmedBookings = data?.bookings.confirmed ?? 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-0.5 text-sm text-slate-500">{today}</p>
      </div>

      {/* KPI Cards */}
      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          Error al cargar métricas. Verifica la conexión con el backend.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              label="Total Properties"
              value={String(totalProperties)}
              iconBg="bg-blue-50"
              icon={<Building2 className="h-5 w-5 text-[#2563EB]" />}
              sub={`${data?.residences.active ?? 0} active`}
            />
            <KpiCard
              label="Active Reservations"
              value={String(confirmedBookings)}
              iconBg="bg-green-50"
              icon={<CalendarCheck className="h-5 w-5 text-[#22C55E]" />}
              sub={`${data?.bookings.pending ?? 0} pending`}
            />
            <KpiCard
              label="Booking Requests"
              value={String(data?.booking_requests.submitted ?? 0)}
              iconBg="bg-orange-50"
              icon={<UserCog className="h-5 w-5 text-[#F97316]" />}
              sub="submitted"
            />
            <KpiCard
              label="Revenue (confirmed)"
              value={revenueTotal}
              iconBg="bg-violet-50"
              icon={<DollarSign className="h-5 w-5 text-violet-600" />}
              sub="all time, USD"
            />
          </>
        )}
      </div>

      {/* Revenue chart + Today Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Revenue Chart */}
        <Card className="border-slate-200 shadow-sm lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-900">
                Revenue — Last 30 days
              </CardTitle>
              <span className="text-xs text-slate-400">Mock data</span>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <RevenueChart data={MOCK_REVENUE_CHART} />
          </CardContent>
        </Card>

        {/* Today Activity */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-900">
                Today&apos;s Activity
              </CardTitle>
              <Badge className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 text-[10px]">
                {MOCK_TODAY_ACTIVITY.length} events
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {MOCK_TODAY_ACTIVITY.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">No activity today</p>
            ) : (
              MOCK_TODAY_ACTIVITY.sort((a, b) => a.time.localeCompare(b.time)).map((item) => (
                <ActivityItem key={item.id} item={item} />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity + Alerts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Requests */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">
              Recent Booking Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : !data?.recent_requests.length ? (
              <p className="py-8 text-center text-sm text-slate-400">No recent requests</p>
            ) : (
              data.recent_requests.slice(0, 6).map((req) => (
                <RecentRequestRow key={req.id} req={req} />
              ))
            )}
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-slate-900">Alerts</CardTitle>
              {MOCK_ALERTS.filter((a) => a.severity === "error").length > 0 && (
                <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50 text-[10px]">
                  {MOCK_ALERTS.filter((a) => a.severity === "error").length} critical
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {MOCK_ALERTS.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">No active alerts</p>
            ) : (
              MOCK_ALERTS
                .sort((a) => (a.severity === "error" ? -1 : 1))
                .map((alert) => <AlertItem key={alert.id} alert={alert} />)
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
