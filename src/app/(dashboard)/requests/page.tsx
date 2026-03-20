"use client"

import { useState } from "react"
import { Clock, Loader2, Search, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { StatCard } from "@/app/(dashboard)/bookings/_components/StatCard"
import { useBookingRequests } from "@/hooks/useBookingRequests"
import { RequestDetailSheet } from "./_components/RequestDetailSheet"
import type { BookingRequest, BookingRequestStatus } from "@/types/booking-requests"

const PAGE_SIZE = 20

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "numeric", month: "short", year: "numeric",
  })
}

function fmt(val: string | number) {
  return Number(val).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function RequestsPage() {
  const [emailInput, setEmailInput] = useState("")
  const [email, setEmail]           = useState("")
  const [status, setStatus]         = useState<BookingRequestStatus | "">("")
  const [checkInFrom, setCheckInFrom] = useState("")
  const [checkInTo, setCheckInTo]     = useState("")
  const [page, setPage]             = useState(1)
  const [selected, setSelected]     = useState<BookingRequest | null>(null)

  const { data, isLoading, isError, isFetching } = useBookingRequests({
    status:        status || undefined,
    email:         email  || undefined,
    check_in_from: checkInFrom || undefined,
    check_in_to:   checkInTo   || undefined,
    page,
  })

  const { data: submittedData } = useBookingRequests({ status: "submitted" })
  const { data: cancelledData } = useBookingRequests({ status: "cancelled" })

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const hasFilters = !!email || !!status || !!checkInFrom || !!checkInTo

  function handleSearch() {
    setEmail(emailInput.trim())
    setPage(1)
  }

  function handleStatusChange(val: string) {
    setStatus(val === "all" ? "" : (val as BookingRequestStatus))
    setPage(1)
  }

  function clearFilters() {
    setEmailInput("")
    setEmail("")
    setStatus("")
    setCheckInFrom("")
    setCheckInTo("")
    setPage(1)
  }

  function handleCancelled(id: string) {
    if (selected?.id === id) setSelected(null)
  }

  return (
    <>
    <div className="space-y-6">
      <PageHeader
        title="Solicitudes"
        subtitle={data ? `${data.count} solicitudes en total` : "Cargando..."}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:w-1/2">
        <StatCard
          label="Pendientes de revisión"
          value={submittedData?.count ?? "—"}
          iconBg="bg-blue-50"
          icon={<Clock className="h-5 w-5 text-blue-600" />}
        />
        <StatCard
          label="Canceladas"
          value={cancelledData?.count ?? "—"}
          iconBg="bg-red-50"
          icon={<XCircle className="h-5 w-5 text-red-500" />}
        />
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-55 gap-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Buscar por email..."
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-9 border-slate-200 text-sm"
            />
          </div>
          <Button variant="outline" size="sm" onClick={handleSearch} className="shrink-0">
            Buscar
          </Button>
        </div>

        <Select value={status || "all"} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-40 border-slate-200 text-sm">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="submitted">Recibida</SelectItem>
            <SelectItem value="cancelled">Cancelada</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={checkInFrom}
            onChange={(e) => { setCheckInFrom(e.target.value); setPage(1) }}
            className="w-36 border-slate-200 text-sm"
          />
          <span className="text-xs text-slate-400">a</span>
          <Input
            type="date"
            value={checkInTo}
            onChange={(e) => { setCheckInTo(e.target.value); setPage(1) }}
            className="w-36 border-slate-200 text-sm"
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500 hover:text-slate-900">
            Limpiar filtros
          </Button>
        )}
      </div>

      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          Error al cargar las solicitudes. Verifica la conexión al backend.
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
                {["Huésped", "Propiedad", "Check-in", "Check-out", "Noches", "Total", "Recibida", "Estado"].map((h) => (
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
                    No se encontraron solicitudes.
                  </TableCell>
                </TableRow>
              ) : (
                data.results.map((req: BookingRequest) => (
                  <TableRow
                    key={req.id}
                    className="border-slate-100 transition-colors hover:bg-slate-50 cursor-pointer"
                    onClick={() => setSelected(req)}
                  >
                    <TableCell>
                      <p className="font-medium text-slate-900">
                        {`${req.first_name} ${req.last_name}`.trim() || "—"}
                      </p>
                      <p className="text-xs text-slate-400">{req.email}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-700">{req.residence_name}</p>
                      <p className="text-xs text-slate-400">{req.residence_slug}</p>
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">{formatDate(req.check_in)}</TableCell>
                    <TableCell className="text-sm text-slate-700">{formatDate(req.check_out)}</TableCell>
                    <TableCell>
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-700">
                        {req.quoted_nights}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-900">
                      {fmt(req.quoted_total)} {req.currency.toUpperCase()}
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(req.created_at)}</TableCell>
                    <TableCell><StatusBadge status={req.status} /></TableCell>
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
              <Button
                variant="outline" size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-7 px-2.5 text-xs"
              >
                Anterior
              </Button>
              <Button
                variant="outline" size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || isFetching}
                className="h-7 px-2.5 text-xs"
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>

    <RequestDetailSheet
      request={selected}
      open={!!selected}
      onClose={() => setSelected(null)}
      onCancelled={handleCancelled}
    />
    </>
  )
}
