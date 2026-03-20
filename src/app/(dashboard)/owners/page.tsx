"use client"

import { useState, useMemo } from "react"
import { Building2, UserCog, Plus, Search, MoreHorizontal, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardContent } from "@/components/ui/card"
import { MOCK_OWNERS } from "@/mocks/owners"
import type { Owner } from "@/types/owners"

const PAGE_SIZE = 5

type StatusFilter = "all" | "active" | "inactive"
type SortField   = "name" | "properties" | "date"

function getInitials(owner: Owner): string {
  return [owner.first_name[0], owner.last_name[0]].join("").toUpperCase()
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function OwnersPage() {
  const [search, setSearch]     = useState("")
  const [status, setStatus]     = useState<StatusFilter>("all")
  const [sort, setSort]         = useState<SortField>("name")
  const [page, setPage]         = useState(1)

  const filtered = useMemo(() => {
    let list = [...MOCK_OWNERS]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (o) =>
          o.first_name.toLowerCase().includes(q) ||
          o.last_name.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q),
      )
    }

    if (status !== "all") {
      list = list.filter((o) => (status === "active" ? o.is_active : !o.is_active))
    }

    list.sort((a, b) => {
      if (sort === "name")       return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`)
      if (sort === "properties") return b.residence_count - a.residence_count
      return new Date(b.date_joined).getTime() - new Date(a.date_joined).getTime()
    })

    return list
  }, [search, status, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const totalActive     = MOCK_OWNERS.filter((o) => o.is_active).length
  const totalProperties = MOCK_OWNERS.reduce((acc, o) => acc + o.residence_count, 0)

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function handleStatus(value: string) {
    setStatus(value as StatusFilter)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Owners</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Gestión de propietarios y sus propiedades
          </p>
        </div>
        <Button className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white gap-2">
          <Plus className="h-4 w-4" />
          Add Owner
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:w-1/2">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <UserCog className="h-5 w-5 text-[#2563EB]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{totalActive}</p>
              <p className="text-xs text-slate-500">Total Owners</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50">
              <Building2 className="h-5 w-5 text-[#F97316]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{totalProperties}</p>
              <p className="text-xs text-slate-500">Active Properties</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search owners..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 border-slate-200 text-sm"
          />
        </div>

        <Select value={status} onValueChange={handleStatus}>
          <SelectTrigger className="w-36 border-slate-200 text-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(v) => setSort(v as SortField)}>
          <SelectTrigger className="w-40 border-slate-200 text-sm">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name A–Z</SelectItem>
            <SelectItem value="properties">Most Properties</SelectItem>
            <SelectItem value="date">Newest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="border-slate-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Owner Name
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Phone
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 text-center">
                Properties
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-16 text-center text-sm text-slate-400">
                  No owners found.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((owner) => (
                <TableRow
                  key={owner.id}
                  className="border-slate-100 transition-colors hover:bg-slate-50"
                >
                  {/* Name */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2563EB]/10 text-xs font-semibold text-[#2563EB]">
                        {getInitials(owner)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {owner.first_name} {owner.last_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          Since {formatDate(owner.date_joined)}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Email */}
                  <TableCell className="text-sm text-slate-600">{owner.email}</TableCell>

                  {/* Phone */}
                  <TableCell className="text-sm text-slate-600">
                    {owner.phone ?? "—"}
                  </TableCell>

                  {/* Properties */}
                  <TableCell className="text-center">
                    <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-700">
                      {owner.residence_count}
                    </span>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {owner.is_active ? (
                      <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50">
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50">
                        Inactive
                      </Badge>
                    )}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem className="text-sm">View profile</DropdownMenuItem>
                          <DropdownMenuItem className="text-sm">View properties</DropdownMenuItem>
                          <DropdownMenuItem className="text-sm text-red-600 focus:text-red-600">
                            Deactivate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length} owners
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-7 px-2.5 text-xs"
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPage(p)}
                  className={`h-7 w-7 p-0 text-xs ${p === page ? "bg-[#2563EB] hover:bg-[#1D4ED8]" : ""}`}
                >
                  {p}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="h-7 px-2.5 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
