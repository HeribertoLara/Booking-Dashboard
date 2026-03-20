import { apiFetch } from "@/lib/api"
import type { LoginCredentials, StaffUser } from "@/types/auth"

export async function staffLogin(credentials: LoginCredentials): Promise<StaffUser> {
  return apiFetch<StaffUser>("/auth/staff/login/", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

export async function staffMe(): Promise<StaffUser> {
  return apiFetch<StaffUser>("/auth/staff/me/")
}

export async function staffLogout(): Promise<void> {
  return apiFetch<void>("/auth/logout/", { method: "POST" })
}
