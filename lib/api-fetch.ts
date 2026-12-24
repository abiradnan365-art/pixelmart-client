import { authClient } from "@/lib/auth-client"

type TokenResponse = {
  data?: { token?: string } | null
  error?: { message?: string } | null
}

let tokenRequest: Promise<string> | null = null

async function requestAccessToken(): Promise<string> {
  const result = (await authClient.token()) as unknown as TokenResponse

  if (result?.error) {
    throw new Error(result.error.message || "Unable to get an access token.")
  }

  const token = result?.data?.token
  if (!token) {
    throw new Error("Unable to get an access token.")
  }

  return token
}

function getAccessToken(): Promise<string> {
  if (!tokenRequest) {
    tokenRequest = requestAccessToken().finally(() => {
      tokenRequest = null
    })
  }

  return tokenRequest
}

/**
 * Fetch wrapper for protected PixelMart API routes.
 * Gets a short-lived JWT from Better Auth and sends it as a Bearer token.
 */
export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getAccessToken()
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(input, { ...init, headers })
  if (response.status !== 401) {
    return response
  }

  // A 401 usually means the short-lived JWT expired; retry once with a fresh token.
  const refreshedToken = await getAccessToken()
  const retryHeaders = new Headers(init.headers)
  retryHeaders.set("Authorization", `Bearer ${refreshedToken}`)
  return fetch(input, { ...init, headers: retryHeaders })
}
