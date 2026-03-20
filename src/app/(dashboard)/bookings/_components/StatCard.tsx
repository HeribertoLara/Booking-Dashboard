import { Card, CardContent } from "@/components/ui/card"

export function StatCard({
  label,
  value,
  icon,
  iconBg,
}: {
  label: string
  value: number | string
  icon: React.ReactNode
  iconBg: string
}) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
