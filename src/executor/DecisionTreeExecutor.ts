import { ActionNode, DecisionTree, NodeId } from '../model/DecisionTree'
import { ExecutionContext } from '../types/ExecutionContext'
import { ExecutionError, ExpressionError } from '../utils/errors'
import { withExceptionHandling } from '../utils/exceptionHandler'
import { Logger } from '../utils/interfaces/logger'
import { logger as defaultLogger } from '../utils/logger'
import { safeEval } from './safeEval'

export class DecisionTreeExecutor {
  private readonly tree: DecisionTree
  private readonly context: {
    variables: Record<string, unknown>
    logger: Logger
    meta?: Record<string, unknown>
  }

  constructor(tree: DecisionTree, context: ExecutionContext = {}) {
    this.tree = tree
    this.context = {
      variables: context.variables ?? {},
      logger: context.logger ?? defaultLogger,
      meta: context.meta,
    }
  }

  private getNode(id: string): ActionNode {
    const node = this.tree.nodes[id]
    if (!node) {
      throw new ExecutionError(`Node with id "${id}" not found`, id)
    }
    return node
  }

  private async executeNode(nodeId: NodeId): Promise<void> {
    const node = this.getNode(nodeId)

    const safeExecute = withExceptionHandling(
      async () => {
        switch (node.type) {
          case 'sendSms':
            this.context.logger.info('[SMS] Sending message', {
              to: node.phoneNumber,
              message: node.message,
              nodeId: node.id,
            })
            break

          case 'sendEmail':
            this.context.logger.info('[Email] Sending email', {
              from: node.from,
              to: node.to,
              subject: node.subject,
              body: node.body,
              nodeId: node.id,
            })
            break

          case 'condition': {
            let result = false
            try {
              result = safeEval(node.expression, this.context.variables)
            } catch (err) {
              if (err instanceof ExpressionError) {
                this.context.logger.error('Expression evaluation failed', {
                  expression: err.expression,
                  availableVars: err.availableVars,
                  code: err.code,
                  nodeId: node.id,
                })
              } else {
                this.context.logger.error(
                  `[FATAL] Unexpected error in condition`,
                  {
                    error: err,
                  }
                )
              }
            }
            this.context.logger.info('[Condition] Evaluated', {
              expression: node.expression,
              result,
              nodeId: node.id,
            })

            const nextId = result ? node.trueBranch : node.falseBranch
            if (nextId) await this.executeNode(nextId)
            break
          }

          case 'loop':
            this.context.logger.info('[Loop] Starting', {
              times: node.times,
              subtreeRoot: node.subtreeRoot,
              nodeId: node.id,
            })
            for (let i = 0; i < node.times; i++) {
              await this.executeNode(node.subtreeRoot)
            }
            break
        }

        if (node.next) {
          await this.executeNode(node.next)
        }
      },
      { nodeId: node.id, action: node.type }
    )

    await safeExecute()
  }

  async run(): Promise<void> {
    await withExceptionHandling(
      async () => {
        this.context.logger.info('Decision tree execution started', {
          entryPoint: this.tree.entryPoint,
        })

        await this.executeNode(this.tree.entryPoint)

        this.context.logger.info('Decision tree execution completed')
      },
      { action: 'runDecisionTree' }
    )()
  }
}
