import type {
  ConditionNode,
  LoopNode,
  SendEmailNode,
  SendSmsNode,
} from '../nodes'

export type NodeId = string

export interface BaseNode {
  id: NodeId
  type: string
  next?: NodeId
}

export type ActionNode = SendSmsNode | SendEmailNode | ConditionNode | LoopNode

export interface DecisionTree {
  entryPoint: NodeId
  nodes: Record<NodeId, ActionNode>
}
