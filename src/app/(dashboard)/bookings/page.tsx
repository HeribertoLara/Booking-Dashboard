"use client"

import { useState } from "react"
import { CalendarCheck, Clock, Download, Loader2, Plus, Search, Users, DollarSign, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { useBookings } from "@/hooks/useBookings"
import { useBookingStats } from "@/hooks/useBookingStats"
import { fetchAllBookings } from "@/services/api/bookings"
import { exportBookingsList } from "@/lib/export"
import { StatusBadge } from "./_components/StatusBadge"
import { StatCard } from "./_components/StatCard"
import { BookingDetailSheet } from "./_components/BookingDetailSheet"
import { NewBookingSheet } from "./_components/NewBookingSheet"
import type { Booking, BookingStatus } from "@/types/bookings"

const PAGE_SIZE = 20

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "numeric", month: "short", year: "numeric",
  })
}

function nightsBetween(checkIn: string, checkOut: string) {
  return Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
  )
}

export default function BookingsPage() {
  const [search, setSearch]           = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [status, setStatus]           = useState<BookingStatus | "">("")
  const [checkInFrom, setCheckInFrom] = useState("")
  const [checkInTo, setCheckInTo]     = useState("")
  const [page, setPage]               = useState(1)
  const [selected, setSelected]       = useState<Booking | null>(null)
  const [newOpen, setNewOpen]         = useState(false)
  const [exporting, setExporting]     = useState(false)

  const { data, isLoading, isError, isFetching } = useBookings({
    status:        status || undefined,
    search:        search || undefined,
    check_in_from: checkInFrom || undefined,
    check_in_to:   checkInTo   || undefined,
    page,
  })

  const { data: stats } = useBookingStats({
    search:        search || undefined,
    check_in_from: checkInFrom || undefined,
    check_in_to:   checkInTo   || undefined,
  })

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const confirmed  = stats?.confirmed ?? 0
  const pending    = stats?.pending   ?? 0
  const cancelled  = stats?.cancelled ?? 0

  function handleSearch() {
    setSearch(searchInput.trim())
    setPage(1)
  }

  function handleStatusChange(val: string) {
    setStatus(val === "all" ? "" : (val as BookingStatus))
    setPage(1)
  }

  function handleDateChange(field: "from" | "to", val: string) {
    if (field === "from") setCheckInFrom(val)
    else setCheckInTo(val)
    setPage(1)
  }

  function clearFilters() {
    setSearch("")
    setSearchInput("")
    setStatus("")
    setCheckInFrom("")
    setCheckInTo("")
    setPage(1)
  }

  const hasFilters = !!search || !!status || !!checkInFrom || !!checkInTo

  return (
    <>
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Reservaciones</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {data ? `${data.count} reservaciones en total` : "Cargando..."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={exporting || !data?.count}
            onClick={async () => {
              setExporting(true)
              try {
                const all = await fetchAllBookings({
                  status:        status || undefined,
                  search:        search || undefined,
                  check_in_from: checkInFrom || undefined,
                  check_in_to:   checkInTo   || undefined,
                })
                exportBookingsList(all)
              } finally {
                setExporting(false)
              }
            }}
            className="gap-2"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Exportar XLSX
          </Button>
          <Button onClick={() => setNewOpen(true)} className="bg-[#2563EB] hover:bg-[#1d4ed8] gap-2">
            <Plus className="h-4 w-4" /> Nueva Reservación
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 lg:w-3/4">
        <StatCard label="Confirmadas" value={confirmed} iconBg="bg-green-50"
          icon={<CalendarCheck className="h-5 w-5 text-green-600" />} />
        <StatCard label="Pendientes" value={pending} iconBg="bg-amber-50"
          icon={<Clock className="h-5 w-5 text-amber-600" />} />
        <StatCard label="Canceladas" value={cancelled} iconBg="bg-red-50"
          icon={<XCircle className="h-5 w-5 text-red-500" />} />
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-55 gap-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Buscar por nombre o email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-9 border-slate-200 text-sm"
            />
          </div>
          <Button variant="outline" size="sm" onClick={handleSearch} className="shrink-0">
            Buscar
          </Button>
        </div>

        <Select value={status || "all"} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-36 border-slate-200 text-sm">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="confirmed">Confirmada</SelectItem>
            <SelectItem value="pending">Pendiente</SelectItem>
            <SelectItem value="cancelled">Cancelada</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Input type="date" value={checkInFrom}
            onChange={(e) => handleDateChange("from", e.target.value)}
            className="w-36 border-slate-200 text-sm" />
          <span className="text-xs text-slate-400">a</span>
          <Input type="date" value={checkInTo}
            onChange={(e) => handleDateChange("to", e.target.value)}
            className="w-36 border-slate-200 text-sm" />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500 hover:text-slate-900">
            Limpiar filtros
          </Button>
        )}
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          Error al cargar las reservaciones. Verifica la conexión al backend.
        </div>
      )}

      {/* Tabla */}
      <Card className="border-slate-200 shadow-sm">
        <div className="relative">
          {isFetching && !isLoading && (
            <div className="absolute right-4 top-3">
              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                {["Huésped", "Propiedad", "Check-in", "Check-out", "Noches", "Huéspedes", "Total", "Estado"].map((h) => (
                  <TableHead key={h} className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <TableCell key={j}><div className="h-4 rounded bg-slate-100 animate-pulse" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : !data?.results.length ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-16 text-center text-sm text-slate-400">
                    No se encontraron reservaciones.
                  </TableCell>
                </TableRow>
              ) : (
                data.results.map((booking: Booking) => (
                  <TableRow
                    key={booking.id}
                    className="border-slate-100 transition-colors hover:bg-slate-50 cursor-pointer"
                    onClick={() => setSelected(booking)}
                  >
                    <TableCell>
                      <p className="font-medium text-slate-900">{booking.guest_name || "—"}</p>
                      <p className="text-xs text-slate-400">{booking.guest_email}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-700">{booking.residence_name}</p>
                      <p className="text-xs text-slate-400">{booking.residence_slug}</p>
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">{formatDate(booking.check_in)}</TableCell>
                    <TableCell className="text-sm text-slate-700">{formatDate(booking.check_out)}</TableCell>
                    <TableCell>
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-700">
                        {nightsBetween(booking.check_in, booking.check_out)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1 text-sm text-slate-600">
                        <Users className="h-3.5 w-3.5 text-slate-400" />{booking.guests}
                      </span>
                    </TableCell>
                    <TableCell>
                      {booking.total_price_usd != null ? (
                        <span className="flex items-center gap-0.5 text-sm font-medium text-slate-900">
                          <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                          {booking.total_price_usd.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell><StatusBadge status={booking.status} /></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {data && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Página {page} de {totalPages} — {data.count} en total
            </p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1} className="h-7 px-2.5 text-xs">
                Anterior
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || isFetching} className="h-7 px-2.5 text-xs">
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>

    <BookingDetailSheet
      booking={selected}
      open={!!selected}
      onClose={() => setSelected(null)}
      onUpdated={(updated) => setSelected(updated)}
      onDeleted={() => setSelected(null)}
    />
    <NewBookingSheet open={newOpen} onClose={() => setNewOpen(false)} />
    </>
  )
}
