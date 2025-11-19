import { ExpressionError } from '../utils/errors'

export function safeEval(
  expression: string,
  variables: Record<string, unknown>
): boolean {
  const allowedKeys = Object.keys(variables)
  if (allowedKeys.length === 0) {
    throw new ExpressionError(
      'No variables provided for expression evaluation',
      expression
    )
  }

  const paramNames = allowedKeys
  const paramValues = allowedKeys.map((key) => variables[key])

  try {
    const func = new Function(...paramNames, `return !!(${expression});`)
    const result = func(...paramValues)

    if (typeof result !== 'boolean') {
      throw new ExpressionError(
        `Expression must evaluate to boolean, got ${typeof result}`,
        expression,
        allowedKeys
      )
    }

    return result
  } catch (err) {
    const e = err as Error
    const errorMessage = err instanceof Error ? err.message : String(err)

    throw new ExpressionError(
      `Failed to evaluate expression: ${errorMessage}`,
      expression,
      allowedKeys,
      { originalError: errorMessage }
    )
  }
}
