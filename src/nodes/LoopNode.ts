import type { BaseNode } from '../model/DecisionTree'

export interface LoopNode extends BaseNode {
  type: 'loop'
  times: number
  subtreeRoot: string
}
