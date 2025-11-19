import type { BaseNode } from '../model/DecisionTree'

export interface ConditionNode extends BaseNode {
  type: 'condition'
  expression: string
  trueBranch: string
  falseBranch?: string
}
