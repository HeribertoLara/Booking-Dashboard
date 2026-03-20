"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function DeleteConfirmContent({
  guestName,
  residenceName,
  onConfirm,
}: {
  guestName: string
  residenceName: string
  onConfirm: () => void
}) {
  const [confirmText, setConfirmText] = useState("")
  const confirmed = confirmText.trim() === guestName.trim()

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>¿Eliminar esta reservación?</AlertDialogTitle>
        <AlertDialogDescription asChild>
          <div className="space-y-3">
            <p>
              Esto eliminará permanentemente la reservación de{" "}
              <span className="font-semibold text-slate-900">{guestName}</span> en{" "}
              <span className="font-semibold text-slate-900">{residenceName}</span>.
              Esta acción no se puede deshacer.
            </p>
            <p className="text-sm">
              Escribe <span className="font-semibold text-slate-900">{guestName}</span> para confirmar:
            </p>
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={guestName}
              className="border-slate-200 text-sm"
              autoFocus
            />
          </div>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel onClick={() => setConfirmText("")}>Cancelar</AlertDialogCancel>
        <AlertDialogAction
          className="bg-red-600 hover:bg-red-700 text-white"
          disabled={!confirmed}
          onClick={() => { if (confirmed) onConfirm() }}
        >
          Eliminar
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}
