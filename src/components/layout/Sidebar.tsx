"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  UserCog,
  Building2,
  DollarSign,
  Users,
  BarChart3,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/dashboard",        label: "Panel",           icon: LayoutDashboard },
  { href: "/bookings",         label: "Reservaciones",   icon: CalendarCheck   },
  { href: "/requests",         label: "Solicitudes",     icon: ClipboardList   },
  { href: "/owners",           label: "Propietarios",    icon: UserCog         },
  { href: "/properties",       label: "Propiedades",     icon: Building2       },
  { href: "/financials",       label: "Finanzas",        icon: DollarSign      },
  { href: "/guests",           label: "Huéspedes",       icon: Users           },
  { href: "/reports",          label: "Reportes",        icon: BarChart3       },
  { href: "/settings",         label: "Configuración",   icon: Settings        },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col bg-[#0F172A]">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6 border-b border-white/10">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
          <span className="text-xs font-bold text-white">V</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-white leading-none">Vimex</p>
          <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-all duration-150",
                    active
                      ? "bg-white/10 text-white font-medium"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-[#F97316]" />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-4 py-3">
        <p className="text-[10px] text-slate-500 text-center">Vimex © 2026</p>
      </div>
    </aside>
  )
}
