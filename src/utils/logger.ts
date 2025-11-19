import { LogLevel, Logger } from './interfaces/logger'

export class ConsoleLogger implements Logger {
  private level: LogLevel

  constructor(level: LogLevel = 'info') {
    this.level = level
  }

  private shouldLog(level: LogLevel): boolean {
    const order: LogLevel[] = ['debug', 'info', 'warn', 'error']
    return order.indexOf(level) >= order.indexOf(this.level)
  }

  private format(level: LogLevel, msg: string, meta?: Record<string, unknown>) {
    const timestamp = new Date().toISOString()
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : ''
    return `[${timestamp}] ${level.toUpperCase()} ${msg}${metaStr}`
  }

  debug(msg: string, meta?: Record<string, unknown>) {
    if (this.shouldLog('debug')) console.log(this.format('debug', msg, meta))
  }
  info(msg: string, meta?: Record<string, unknown>) {
    if (this.shouldLog('info')) console.log(this.format('info', msg, meta))
  }
  warn(msg: string, meta?: Record<string, unknown>) {
    if (this.shouldLog('warn')) console.warn(this.format('warn', msg, meta))
  }
  error(msg: string, meta?: Record<string, unknown>) {
    if (this.shouldLog('error')) console.error(this.format('error', msg, meta))
  }
}

export const logger = new ConsoleLogger(
  (process.env.LOG_LEVEL as LogLevel) || 'info'
)
