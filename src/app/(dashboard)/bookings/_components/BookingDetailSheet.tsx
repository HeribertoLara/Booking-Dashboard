"use client"

import { useState } from "react"
import { useForm, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import {
  DollarSign,
  Download,
  Hash,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Building2,
  Users,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { StatusBadge } from "./StatusBadge"
import { DeleteConfirmContent } from "./DeleteConfirmContent"
import { toast } from "sonner"
import { updateBooking, deleteBooking } from "@/services/api/bookings"
import { exportBookingDetail } from "@/lib/export"
import type { Booking, BookingStatus } from "@/types/bookings"

export const editBookingSchema = z.object({
  status:          z.enum(["pending", "confirmed", "cancelled"]),
  guest_name:      z.string().min(1, { message: "Requerido" }),
  guest_email:     z.email({ message: "Email inválido" }),
  guest_phone:     z.string().optional(),
  guests:          z.number().int().min(1, { message: "Mínimo 1" }),
  check_in:        z.string().min(1, { message: "Requerido" }),
  check_out:       z.string().min(1, { message: "Requerido" }),
  total_price_usd: z.number().min(0, { message: "Debe ser ≥ 0" }),
})
export type EditBookingForm = z.infer<typeof editBookingSchema>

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

export function BookingDetailSheet({
  booking,
  open,
  onClose,
  onUpdated,
  onDeleted,
}: {
  booking: Booking | null
  open: boolean
  onClose: () => void
  onUpdated: (b: Booking) => void
  onDeleted: () => void
}) {
  const [editing, setEditing] = useState(false)
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset, setValue, formState: { errors } } =
    useForm<EditBookingForm>({
      resolver: zodResolver(editBookingSchema) as unknown as Resolver<EditBookingForm>,
    })

  const mutation = useMutation({
    mutationFn: (values: EditBookingForm) => updateBooking(booking!.id, values),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["bookings-stats"] })
      onUpdated(updated)
      setEditing(false)
      mutation.reset()
      toast.success("Reservación actualizada")
    },
    onError: () => toast.error("Error al guardar los cambios"),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteBooking(booking!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["bookings-stats"] })
      toast.success("Reservación eliminada")
      onDeleted()
    },
    onError: () => toast.error("Error al eliminar la reservación"),
  })

  function enterEdit() {
    if (!booking) return
    reset({
      status:          booking.status,
      guest_name:      booking.guest_name,
      guest_email:     booking.guest_email,
      guest_phone:     booking.guest_phone ?? "",
      guests:          booking.guests,
      check_in:        booking.check_in,
      check_out:       booking.check_out,
      total_price_usd: booking.total_price_usd ?? 0,
    })
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    mutation.reset()
  }

  function handleClose() {
    setEditing(false)
    mutation.reset()
    deleteMutation.reset()
    onClose()
  }

  if (!booking) return null

  const nights = nightsBetween(booking.check_in, booking.check_out)

  return (
    <Sheet open={open} onOpenChange={(v) => !v && handleClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto px-6">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-semibold text-slate-900">
              {editing ? "Editar Reservación" : "Detalle de Reservación"}
            </SheetTitle>
            {!editing ? (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={enterEdit}>
                <Pencil className="h-3.5 w-3.5" /> Editar
              </Button>
            ) : (
              <Button variant="ghost" size="sm" className="gap-1.5 text-slate-500" onClick={cancelEdit}>
                <X className="h-3.5 w-3.5" /> Cancelar
              </Button>
            )}
          </div>
          <SheetDescription className="sr-only">
            Ver o editar los detalles de la reservación.
          </SheetDescription>
        </SheetHeader>

        {editing ? (
          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</label>
              <Select
                defaultValue={booking.status}
                onValueChange={(v) => setValue("status", v as BookingStatus, { shouldValidate: true })}
              >
                <SelectTrigger className="border-slate-200 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="confirmed">Confirmada</SelectItem>
                  <SelectItem value="cancelled">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nombre del Huésped</label>
              <Input className="border-slate-200 text-sm" {...register("guest_name")} />
              {errors.guest_name && <p className="text-xs text-red-500">{errors.guest_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</label>
              <Input type="email" className="border-slate-200 text-sm" {...register("guest_email")} />
              {errors.guest_email && <p className="text-xs text-red-500">{errors.guest_email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Teléfono</label>
              <Input type="tel" className="border-slate-200 text-sm" {...register("guest_phone")} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Huéspedes</label>
              <Input type="number" min={1} className="border-slate-200 text-sm" {...register("guests", { valueAsNumber: true })} />
              {errors.guests && <p className="text-xs text-red-500">{errors.guests.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Check-in</label>
                <Input type="date" className="border-slate-200 text-sm" {...register("check_in")} />
                {errors.check_in && <p className="text-xs text-red-500">{errors.check_in.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Check-out</label>
                <Input type="date" className="border-slate-200 text-sm" {...register("check_out")} />
                {errors.check_out && <p className="text-xs text-red-500">{errors.check_out.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total (USD)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input type="number" min={0} step="0.01" className="pl-8 border-slate-200 text-sm" {...register("total_price_usd", { valueAsNumber: true })} />
              </div>
              {errors.total_price_usd && <p className="text-xs text-red-500">{errors.total_price_usd.message}</p>}
            </div>

            {mutation.isError && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {(mutation.error as { message?: string })?.message ?? "Error al guardar los cambios."}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={cancelEdit} disabled={mutation.isPending}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8]" disabled={mutation.isPending}>
                {mutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Guardando…</>
                  : "Guardar Cambios"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <StatusBadge status={booking.status} />
              <span className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                <Hash className="h-3 w-3" />
                {booking.id.slice(0, 8).toUpperCase()}
              </span>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Huésped</p>
              <p className="font-semibold text-slate-900 text-base">{booking.guest_name || "—"}</p>
              <div className="space-y-1.5">
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />{booking.guest_email || "—"}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />{booking.guest_phone || "—"}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  {booking.guests} {booking.guests === 1 ? "huésped" : "huéspedes"}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Propiedad</p>
              <p className="flex items-center gap-2 font-semibold text-slate-900">
                <Building2 className="h-4 w-4 text-[#2563EB] shrink-0" />{booking.residence_name}
              </p>
              <p className="text-xs text-slate-400 pl-6">{booking.residence_slug}</p>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Estadía</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Check-in</p>
                  <p className="text-sm font-medium text-slate-900">{formatDate(booking.check_in)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Check-out</p>
                  <p className="text-sm font-medium text-slate-900">{formatDate(booking.check_out)}</p>
                </div>
              </div>
              <p className="text-sm text-slate-500">{nights} {nights === 1 ? "noche" : "noches"}</p>
            </div>

            {booking.special_notes && (
              <div className="rounded-lg border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Notas del Huésped</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{booking.special_notes}</p>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total</p>
              <p className="flex items-center gap-1 text-2xl font-bold text-slate-900">
                <DollarSign className="h-5 w-5 text-slate-400" />
                {booking.total_price_usd != null ? booking.total_price_usd.toLocaleString() : "—"}
                <span className="text-sm font-normal text-slate-400 ml-1">USD</span>
              </p>
            </div>

            <div className="space-y-1 text-xs text-slate-400">
              <p>Creado: {formatDate(booking.created_at)}</p>
              <p>Actualizado: {formatDate(booking.updated_at)}</p>
            </div>

            <Button variant="outline" className="w-full gap-2" onClick={() => exportBookingDetail(booking)}>
              <Download className="h-4 w-4" /> Descargar XLSX
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Eliminando…</>
                    : "Eliminar Reservación"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <DeleteConfirmContent
                  guestName={booking.guest_name}
                  residenceName={booking.residence_name}
                  onConfirm={() => deleteMutation.mutate()}
                />
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
