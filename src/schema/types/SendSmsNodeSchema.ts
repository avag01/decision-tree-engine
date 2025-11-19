import { z } from 'zod'

export const SendSmsNodeSchema = z.object({
  id: z.string(),
  type: z.literal('sendSms'),
  phoneNumber: z.string().min(1),
  message: z.string().min(1),
  next: z.string().optional(),
})
