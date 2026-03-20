import { Badge } from "@/components/ui/badge"

const styles: Record<string, string> = {
  confirmed: "bg-green-50 text-green-700 border-green-200 hover:bg-green-50",
  pending:   "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50",
  cancelled: "bg-red-50 text-red-600 border-red-200 hover:bg-red-50",
  submitted: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50",
  active:    "bg-green-50 text-green-700 border-green-200 hover:bg-green-50",
  draft:     "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100",
  paused:    "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50",
  archived:  "bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-50",
}

const labels: Record<string, string> = {
  confirmed: "Confirmada",
  pending:   "Pendiente",
  cancelled: "Cancelada",
  submitted: "Recibida",
  active:    "Activa",
  draft:     "Borrador",
  paused:    "Pausada",
  archived:  "Archivada",
}

export function StatusBadge({ status }: { status: string }) {
  const cls = styles[status] ?? "bg-slate-50 text-slate-500 border-slate-200"
  return <Badge className={cls}>{labels[status] ?? status}</Badge>
}
