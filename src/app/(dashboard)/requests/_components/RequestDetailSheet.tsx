"use client"

import { useQueryClient, useMutation } from "@tanstack/react-query"
import {
  Building2, CalendarDays, DollarSign, Hash, Loader2, Mail, MessageSquare, Phone, Users, X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { toast } from "sonner"
import { cancelBookingRequest } from "@/services/api/booking-requests"
import type { BookingRequest } from "@/types/booking-requests"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "numeric", month: "short", year: "numeric",
  })
}

function fmt(val: string | number) {
  return Number(val).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function RequestDetailSheet({
  request,
  open,
  onClose,
  onCancelled,
}: {
  request: BookingRequest | null
  open: boolean
  onClose: () => void
  onCancelled: (id: string) => void
}) {
  const queryClient = useQueryClient()

  const cancelMutation = useMutation({
    mutationFn: () => cancelBookingRequest(request!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking-requests"] })
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["bookings-stats"] })
      toast.success("Solicitud cancelada")
      onCancelled(request!.id)
    },
    onError: (err: { code?: string } | null) => {
      if (err?.code === "ALREADY_CANCELLED") {
        toast.error("Esta solicitud ya estaba cancelada")
      } else {
        toast.error("Error al cancelar la solicitud")
      }
    },
  })

  function handleClose() {
    cancelMutation.reset()
    onClose()
  }

  if (!request) return null

  const guestName = `${request.first_name} ${request.last_name}`.trim()
  const currency = request.currency.toUpperCase()

  return (
    <Sheet open={open} onOpenChange={(v) => !v && handleClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto px-6">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-semibold text-slate-900">
              Detalle de Solicitud
            </SheetTitle>
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <SheetDescription className="sr-only">
            Ver detalles de la solicitud de reservación.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          {/* Estado + ID */}
          <div className="flex items-center justify-between">
            <StatusBadge status={request.status} />
            <span className="flex items-center gap-1 text-xs text-slate-400 font-mono">
              <Hash className="h-3 w-3" />
              {request.id.slice(0, 8).toUpperCase()}
            </span>
          </div>

          {/* Huésped */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Huésped</p>
            <p className="font-semibold text-slate-900 text-base">{guestName || "—"}</p>
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />{request.email || "—"}
              </p>
              {request.phone && (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />{request.phone}
                </p>
              )}
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {request.guests} {request.guests === 1 ? "huésped" : "huéspedes"}
              </p>
            </div>
          </div>

          {/* Propiedad */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Propiedad</p>
            <p className="flex items-center gap-2 font-semibold text-slate-900">
              <Building2 className="h-4 w-4 text-[#2563EB] shrink-0" />
              {request.residence_name}
            </p>
            <p className="text-xs text-slate-400 pl-6">{request.residence_slug}</p>
          </div>

          {/* Estadía */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Estadía</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400 mb-1">Check-in</p>
                <p className="text-sm font-medium text-slate-900">{formatDate(request.check_in)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Check-out</p>
                <p className="text-sm font-medium text-slate-900">{formatDate(request.check_out)}</p>
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
              {request.quoted_nights} {request.quoted_nights === 1 ? "noche" : "noches"}
            </p>
          </div>

          {/* Cotización */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Cotización ({currency})</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono">{fmt(request.quoted_subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Limpieza</span>
                <span className="font-mono">{fmt(request.quoted_cleaning_fee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Servicio</span>
                <span className="font-mono">{fmt(request.quoted_service_fee)}</span>
              </div>
              <div className="flex justify-between font-semibold text-slate-900 border-t border-slate-100 pt-2 mt-2">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-slate-400" />Total
                </span>
                <span className="font-mono tabular-nums">{fmt(request.quoted_total)}</span>
              </div>
            </div>
          </div>

          {/* Notas */}
          {request.special_notes && (
            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <MessageSquare className="h-3.5 w-3.5" />Notas del Huésped
              </p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{request.special_notes}</p>
            </div>
          )}

          {/* Reservación vinculada */}
          {request.linked_booking_status && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Reservación Vinculada</p>
              <StatusBadge status={request.linked_booking_status} />
            </div>
          )}

          {/* Fechas */}
          <div className="space-y-1 text-xs text-slate-400">
            <p>Recibida: {formatDate(request.created_at)}</p>
            <p>Actualizada: {formatDate(request.updated_at)}</p>
          </div>

          {/* Cancelar */}
          {request.status === "submitted" && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                  disabled={cancelMutation.isPending}
                >
                  {cancelMutation.isPending
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cancelando…</>
                    : "Cancelar Solicitud"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Cancelar esta solicitud?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esto cancelará la solicitud de <strong>{guestName}</strong> para{" "}
                    <strong>{request.residence_name}</strong> y liberará esas fechas.
                    {request.linked_booking && " La reservación vinculada también será cancelada."}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Mantener</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => cancelMutation.mutate()}
                  >
                    Sí, cancelar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
