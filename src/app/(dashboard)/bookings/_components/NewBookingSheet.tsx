"use client"

import { useForm, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import { DollarSign, Loader2 } from "lucide-react"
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
import { toast } from "sonner"
import { useResidences } from "@/hooks/useResidences"
import { createBooking } from "@/services/api/bookings"

export const newBookingSchema = z.object({
  residence_id:    z.string().min(1, { message: "Selecciona una propiedad" }),
  check_in:        z.string().min(1, { message: "Requerido" }),
  check_out:       z.string().min(1, { message: "Requerido" }),
  guests:          z.number().int().min(1, { message: "Mínimo 1 huésped" }),
  guest_name:      z.string().min(1, { message: "Requerido" }),
  guest_email:     z.email({ message: "Email inválido" }),
  guest_phone:     z.string().optional(),
  total_price_usd: z.number().min(0, { message: "Debe ser ≥ 0" }),
})
export type NewBookingForm = z.infer<typeof newBookingSchema>

export function NewBookingSheet({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { data: residences = [], isLoading: loadingResidences } = useResidences()
  const activeResidences = residences.filter((r) => r.status === "active")

  const { register, handleSubmit, reset, setValue, formState: { errors } } =
    useForm<NewBookingForm>({
      resolver: zodResolver(newBookingSchema) as unknown as Resolver<NewBookingForm>,
    })

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      queryClient.invalidateQueries({ queryKey: ["bookings-stats"] })
      toast.success("Reservación creada")
      reset()
      onClose()
    },
    onError: () => toast.error("Error al crear la reservación"),
  })

  function handleClose() {
    reset()
    mutation.reset()
    onClose()
  }

  return (
    <Sheet open={open} onOpenChange={(v) => !v && handleClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto px-6">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-lg font-semibold text-slate-900">
            Nueva Reservación
          </SheetTitle>
          <SheetDescription className="sr-only">
            Completa los campos para crear una reservación manualmente.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Propiedad
            </label>
            <Select
              disabled={loadingResidences}
              onValueChange={(v) => setValue("residence_id", v, { shouldValidate: true })}
            >
              <SelectTrigger className="border-slate-200 text-sm">
                <SelectValue placeholder={loadingResidences ? "Cargando…" : "Seleccionar propiedad"} />
              </SelectTrigger>
              <SelectContent>
                {activeResidences.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.residence_id && <p className="text-xs text-red-500">{errors.residence_id.message}</p>}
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
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Huéspedes</label>
            <Input type="number" min={1} placeholder="2" className="border-slate-200 text-sm"
              {...register("guests", { valueAsNumber: true })} />
            {errors.guests && <p className="text-xs text-red-500">{errors.guests.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nombre del Huésped</label>
            <Input placeholder="Juan Pérez" className="border-slate-200 text-sm" {...register("guest_name")} />
            {errors.guest_name && <p className="text-xs text-red-500">{errors.guest_name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email del Huésped</label>
            <Input type="email" placeholder="juan@ejemplo.com" className="border-slate-200 text-sm" {...register("guest_email")} />
            {errors.guest_email && <p className="text-xs text-red-500">{errors.guest_email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Teléfono <span className="normal-case font-normal text-slate-400">(opcional)</span>
            </label>
            <Input type="tel" placeholder="+52 55 1234 5678" className="border-slate-200 text-sm" {...register("guest_phone")} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Precio Total (USD)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input type="number" min={0} step="0.01" placeholder="0.00" className="pl-8 border-slate-200 text-sm"
                {...register("total_price_usd", { valueAsNumber: true })} />
            </div>
            {errors.total_price_usd && <p className="text-xs text-red-500">{errors.total_price_usd.message}</p>}
          </div>

          {mutation.isError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 space-y-1">
              {(() => {
                const err = mutation.error as { data?: Record<string, unknown>; message?: string } | null
                if (err?.data && typeof err.data === "object") {
                  const entries = Object.entries(err.data)
                  if (entries.length > 0) {
                    return entries.map(([field, msgs]) => (
                      <p key={field}>
                        <span className="font-semibold">{field}:</span>{" "}
                        {Array.isArray(msgs) ? msgs.join(" ") : String(msgs)}
                      </p>
                    ))
                  }
                }
                return <p>{err?.message ?? "Error al crear la reservación."}</p>
              })()}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={handleClose} disabled={mutation.isPending}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8]" disabled={mutation.isPending}>
              {mutation.isPending
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Guardando…</>
                : "Crear Reservación"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
