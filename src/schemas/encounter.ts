import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const EncounterVersionDetailSchema = z.object({
  max_chance: z.number(),
  version: NamedAPIResourceSchema,
})

export const EncounterSchema = z.object({
  location_area: NamedAPIResourceSchema,
  version_details: z.array(EncounterVersionDetailSchema),
})

export type Encounter = z.infer<typeof EncounterSchema>

export const EncounterListSchema = z.array(EncounterSchema)

export type EncounterList = z.infer<typeof EncounterListSchema>
