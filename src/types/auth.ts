export interface StaffUser {
  id: number
  email: string
  first_name: string
  last_name: string
  is_staff: boolean
  is_superuser: boolean
}

export interface LoginCredentials {
  email: string    // el backend espera el campo "email" (puede ser username o email)
  password: string
}
