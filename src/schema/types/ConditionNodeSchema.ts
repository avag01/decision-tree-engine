import { z } from 'zod'

export const ConditionNodeSchema = z.object({
  id: z.string(),
  type: z.literal('condition'),
  expression: z.string().min(1),
  trueBranch: z.string(),
  falseBranch: z.string().optional(),
  next: z.string().optional(),
})
