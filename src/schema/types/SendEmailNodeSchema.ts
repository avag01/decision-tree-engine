import { z } from 'zod'

export const SendEmailNodeSchema = z.object({
  id: z.string(),
  type: z.literal('sendEmail'),
  from: z.string().email(),
  to: z.string().email(),
  subject: z.string(),
  body: z.string(),
  next: z.string().optional(),
})
