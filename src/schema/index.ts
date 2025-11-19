import { z } from 'zod'
import {
  ConditionNodeSchema,
  LoopNodeSchema,
  SendEmailNodeSchema,
  SendSmsNodeSchema,
} from './types'

const ActionNodeSchema = z.discriminatedUnion('type', [
  SendSmsNodeSchema,
  SendEmailNodeSchema,
  ConditionNodeSchema,
  LoopNodeSchema,
])

export const DecisionTreeSchema = z.object({
  entryPoint: z.string(),
  nodes: z.record(ActionNodeSchema),
})

export type ParsedDecisionTree = z.infer<typeof DecisionTreeSchema>

export {
  ActionNodeSchema,
  ConditionNodeSchema,
  LoopNodeSchema,
  SendEmailNodeSchema,
  SendSmsNodeSchema,
}
