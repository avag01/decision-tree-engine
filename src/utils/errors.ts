/** App Exeptions */
export class AppError extends Error {
  public readonly code: string
  public readonly context?: Record<string, unknown>
  public readonly nodeId?: string
  public readonly expression?: string
  public readonly availableVars?: string[]

  constructor(
    message: string,
    code: string,
    context?: Record<string, unknown> & {
      nodeId?: string
      expression?: string
      availableVars?: string[]
    }
  ) {
    super(message)
    this.name = this.constructor.name
    this.code = code
    this.context = context

    if (context) {
      this.nodeId = context.nodeId
      this.expression = context.expression
      this.availableVars = context.availableVars
    }
  }
}

export class ExecutionError extends AppError {
  constructor(
    message: string,
    public readonly nodeId: string,
    context?: Record<string, unknown>
  ) {
    super(message, 'EXECUTION_ERROR', { nodeId, ...context })
  }
}

export class ExpressionError extends AppError {
  constructor(
    message: string,
    public readonly expression: string,
    public readonly availableVars?: string[],
    context?: Record<string, unknown>
  ) {
    super(message, 'EXPRESSION_ERROR', {
      expression,
      availableVars,
      ...context,
    })
  }
}
