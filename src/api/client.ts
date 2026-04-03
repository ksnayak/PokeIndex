import type { z } from "zod"

import { POKEAPI_BASE_URL } from "@/lib/constants"

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export class ValidationError extends Error {
  issues: z.ZodIssue[]

  constructor(message: string, issues: z.ZodIssue[]) {
    super(message)
    this.name = "ValidationError"
    this.issues = issues
  }
}

export async function fetchFromApi<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const url = path.startsWith("http") ? path : `${POKEAPI_BASE_URL}${path}`

  const response = await fetch(url)

  if (!response.ok) {
    throw new ApiError(
      `API request failed: ${response.statusText}`,
      response.status,
    )
  }

  const json: unknown = await response.json()
  const result = schema.safeParse(json)

  if (!result.success) {
    throw new ValidationError(
      "Unexpected API response shape",
      result.error.issues,
    )
  }

  return result.data
}
