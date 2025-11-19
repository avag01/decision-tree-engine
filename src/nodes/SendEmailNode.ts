import type { BaseNode } from '../model/DecisionTree'

export interface SendEmailNode extends BaseNode {
  type: 'sendEmail'
  from: string
  to: string
  subject: string
  body: string
}
