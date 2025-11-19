import type { BaseNode } from '../model/DecisionTree'

export interface SendSmsNode extends BaseNode {
  type: 'sendSms'
  phoneNumber: string
  message: string
}
