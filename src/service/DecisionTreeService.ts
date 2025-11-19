import { DecisionTreeExecutor } from '../executor/DecisionTreeExecutor'
import { DecisionTreeSchema } from '../schema'
import { ExecutionContext } from '../types/ExecutionContext'

export class DecisionTreeService {
  static parse(json: unknown) {
    const result = DecisionTreeSchema.safeParse(json)
    if (!result.success)
      throw new Error(`Invalid tree: ${result.error.message}`)
    return result.data
  }

  static async execute(json: unknown, context: ExecutionContext = {}) {
    const tree = this.parse(json)
    const executor = new DecisionTreeExecutor(tree, context)
    await executor.run()
  }
}
