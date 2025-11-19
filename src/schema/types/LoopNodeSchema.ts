import { z } from 'zod'

export const LoopNodeSchema = z.object({
  id: z.string(),
  type: z.literal('loop'),
  times: z.number().int().min(0),
  subtreeRoot: z.string(),
  next: z.string().optional(),
})
