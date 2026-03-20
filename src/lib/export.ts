import * as XLSX from "xlsx"
import type { Booking } from "@/types/bookings"

function nightsBetween(checkIn: string, checkOut: string) {
  return Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
  )
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day:   "numeric",
    year:  "numeric",
  })
}

function bookingsToRows(bookings: Booking[]) {
  return bookings.map((b) => ({
    "ID":            b.id,
    "Status":        b.status,
    "Guest Name":    b.guest_name,
    "Guest Email":   b.guest_email,
    "Guest Phone":   b.guest_phone || "",
    "Guests":        b.guests,
    "Property":      b.residence_name,
    "Check-in":      fmt(b.check_in),
    "Check-out":     fmt(b.check_out),
    "Nights":        nightsBetween(b.check_in, b.check_out),
    "Total (USD)":   b.total_price_usd ?? "",
    "Created":       fmt(b.created_at),
    "Updated":       fmt(b.updated_at),
  }))
}

export function exportBookingsList(bookings: Booking[], filename = "reservations") {
  const ws = XLSX.utils.json_to_sheet(bookingsToRows(bookings))

  // Column widths
  ws["!cols"] = [
    { wch: 38 }, // ID
    { wch: 12 }, // Status
    { wch: 22 }, // Guest Name
    { wch: 28 }, // Guest Email
    { wch: 18 }, // Guest Phone
    { wch: 8  }, // Guests
    { wch: 24 }, // Property
    { wch: 14 }, // Check-in
    { wch: 14 }, // Check-out
    { wch: 8  }, // Nights
    { wch: 14 }, // Total
    { wch: 14 }, // Created
    { wch: 14 }, // Updated
  ]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Reservations")

  const date = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `${filename}_${date}.xlsx`)
}

export function exportBookingDetail(booking: Booking) {
  const ws = XLSX.utils.json_to_sheet([
    { Field: "ID",           Value: booking.id },
    { Field: "Status",       Value: booking.status },
    { Field: "Guest Name",   Value: booking.guest_name },
    { Field: "Guest Email",  Value: booking.guest_email },
    { Field: "Guest Phone",  Value: booking.guest_phone || "" },
    { Field: "Guests",       Value: booking.guests },
    { Field: "Property",     Value: booking.residence_name },
    { Field: "Slug",         Value: booking.residence_slug },
    { Field: "Check-in",     Value: fmt(booking.check_in) },
    { Field: "Check-out",    Value: fmt(booking.check_out) },
    { Field: "Nights",       Value: nightsBetween(booking.check_in, booking.check_out) },
    { Field: "Total (USD)",  Value: booking.total_price_usd ?? "" },
    { Field: "Created",      Value: fmt(booking.created_at) },
    { Field: "Updated",      Value: fmt(booking.updated_at) },
  ])

  ws["!cols"] = [{ wch: 16 }, { wch: 38 }]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Reservation")

  const safeName = booking.guest_name.replace(/[^a-z0-9]/gi, "_").toLowerCase()
  XLSX.writeFile(wb, `reservation_${safeName}_${booking.check_in}.xlsx`)
}
