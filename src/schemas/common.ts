import { z } from "zod"

export const NamedAPIResourceSchema = z.object({
  name: z.string(),
  url: z.string(),
})

export type NamedAPIResource = z.infer<typeof NamedAPIResourceSchema>

export const NamedAPIResourceListSchema = z.object({
  count: z.number(),
  results: z.array(NamedAPIResourceSchema),
})

export type NamedAPIResourceList = z.infer<typeof NamedAPIResourceListSchema>
