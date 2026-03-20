import { Badge } from "@/components/ui/badge"
import type { BookingStatus } from "@/types/bookings"

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-green-50 text-green-700 border-green-200 hover:bg-green-50",
  pending:   "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50",
  cancelled: "bg-red-50 text-red-600 border-red-200 hover:bg-red-50",
}

const labels: Record<BookingStatus, string> = {
  confirmed: "Confirmada",
  pending:   "Pendiente",
  cancelled: "Cancelada",
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge className={styles[status]}>{labels[status]}</Badge>
}
