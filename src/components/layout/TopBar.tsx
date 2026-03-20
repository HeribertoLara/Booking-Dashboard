"use client"

import { useRouter } from "next/navigation"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Bell, LogOut } from "lucide-react"
import { staffLogout } from "@/services/api/auth"
import { useStaffMe } from "@/hooks/useStaffMe"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function TopBar() {
  const router      = useRouter()
  const queryClient = useQueryClient()
  const { data: user } = useStaffMe()

  const logout = useMutation({
    mutationFn: staffLogout,
    onSettled: () => {
      queryClient.clear()
      router.replace("/login")
    },
  })

  const initials = user
    ? [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join("").toUpperCase() ||
      user.email[0].toUpperCase()
    : ""

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email
    : ""

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div />

      <div className="flex items-center gap-3">
        {/* Notificaciones */}
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          aria-label="Notificaciones"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F97316]" />
        </button>

        {/* Usuario */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-slate-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium text-slate-900 leading-none">{displayName}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-none">
                  {user?.is_superuser ? "Superadmin" : "Staff"}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="text-red-600 focus:text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
