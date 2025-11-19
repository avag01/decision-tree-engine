import { AppError } from './errors'
import { logger } from './logger'

export function withExceptionHandling<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  meta: { nodeId?: string; action?: string } = {}
) {
  return async (...args: T): Promise<R | null> => {
    try {
      return await fn(...args)
    } catch (error) {
      if (error instanceof AppError) {
        logger.error('AppError caught', {
          message: error.message,
          code: error.code,
          nodeId: error.nodeId ?? meta.nodeId,
          action: meta.action,
          expression: error.expression,
          context: error.context,
        })
      } else {
        const err = error instanceof Error ? error : new Error(String(error))
        logger.error('AppError caught', {
          message: err.message,
          stack: err.stack,
          nodeId: meta.nodeId,
          action: meta.action,
        })
      }
      return null
    }
  }
}
