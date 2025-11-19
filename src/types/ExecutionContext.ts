import type { Logger } from '../utils/interfaces/logger'

export interface ExecutionContext {
  /** Variables available during expression evaluation (e.g. date, userId, etc.) */
  variables?: Record<string, unknown>

  /** Optional custom logger — if not provided, falls back to ConsoleLogger */
  logger?: Logger

  /** Optional: correlation ID, request ID, user context, etc. */
  meta?: Record<string, unknown>
}
