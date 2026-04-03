import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const GenerationSchema = z.object({
  id: z.number(),
  name: z.string(),
  pokemon_species: z.array(NamedAPIResourceSchema),
  main_region: NamedAPIResourceSchema,
})

export type Generation = z.infer<typeof GenerationSchema>
