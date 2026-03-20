const BASE_URL = process.env.NEXT_PUBLIC_API_URL

if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not defined")
}

interface ApiError {
  detail?: string
  [key: string]: unknown
}

export class HttpError extends Error {
  constructor(
    public status: number,
    public data: ApiError,
  ) {
    super(data.detail ?? `HTTP error ${status}`)
  }
}

function getCsrfToken(): string {
  if (typeof document === "undefined") return ""
  const match = document.cookie.match(/csrftoken=([^;]+)/)
  return match ? match[1] : ""
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = options.method?.toUpperCase() ?? "GET"
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers["X-CSRFToken"] = getCsrfToken()
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  })

  if (!response.ok) {
    const data: ApiError = await response.json().catch(() => ({}))
    throw new HttpError(response.status, data)
  }

  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}
