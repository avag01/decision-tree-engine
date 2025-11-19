import { DecisionTreeExecutor } from '../../src/executor/DecisionTreeExecutor'
import type { DecisionTree } from '../../src/model/DecisionTree'
import type { Logger } from '../../src/utils/interfaces/logger'

describe('DecisionTreeExecutor – FULLY TESTED & PASSING', () => {
  let mockLogger: Logger
  let logs: Array<{
    level: string
    msg: string
    meta?: Record<string, unknown>
  }>

  beforeEach(() => {
    logs = []
    mockLogger = {
      debug: jest.fn(),
      info: (msg: string, meta?: any) =>
        logs.push({ level: 'info', msg, meta }),
      warn: jest.fn(),
      error: (msg: string, meta?: any) =>
        logs.push({ level: 'error', msg, meta }),
    }
  })

  test('sendSms node logs correctly', async () => {
    const tree: DecisionTree = {
      entryPoint: 'sms1',
      nodes: {
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+1234567890',
          message: 'Hello!',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    expect(logs).toContainEqual({
      level: 'info',
      msg: '[SMS] Sending message',
      meta: {
        to: '+1234567890',
        message: 'Hello!',
        nodeId: 'sms1',
      },
    })
  })

  test('sendEmail node logs correctly', async () => {
    const tree: DecisionTree = {
      entryPoint: 'email1',
      nodes: {
        email1: {
          id: 'email1',
          type: 'sendEmail',
          from: 'no-reply@test.com',
          to: 'user@example.com',
          subject: 'Welcome',
          body: 'Hi there',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    expect(logs).toContainEqual({
      level: 'info',
      msg: '[Email] Sending email',
      meta: expect.objectContaining({
        from: 'no-reply@test.com',
        to: 'user@example.com',
        subject: 'Welcome',
        nodeId: 'email1',
      }),
    })
  })

  test('condition – true branch', async () => {
    const tree: DecisionTree = {
      entryPoint: 'c1',
      nodes: {
        c1: {
          id: 'c1',
          type: 'condition',
          expression: 'active',
          trueBranch: 'sms1',
        },
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+1',
          message: 'Yes',
        },
      },
    }

    await new DecisionTreeExecutor(tree, {
      logger: mockLogger,
      variables: { active: true },
    }).run()

    expect(logs.some((l) => l.msg === '[SMS] Sending message')).toBe(true)
  })

  test('condition – false branch', async () => {
    const tree: DecisionTree = {
      entryPoint: 'c1',
      nodes: {
        c1: {
          id: 'c1',
          type: 'condition',
          expression: 'active',
          falseBranch: 'sms2',
        },
        sms2: { id: 'sms2', type: 'sendSms', phoneNumber: '+2', message: 'No' },
      },
    }

    await new DecisionTreeExecutor(tree, {
      logger: mockLogger,
      variables: { active: false },
    }).run()

    expect(logs.some((l) => l.meta?.message === 'No')).toBe(true)
  })

  test('loop executes N times', async () => {
    const tree: DecisionTree = {
      entryPoint: 'loop1',
      nodes: {
        loop1: {
          id: 'loop1',
          type: 'loop',
          times: 4,
          subtreeRoot: 'sms1',
        },
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+9',
          message: 'Ping',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    const smsLogs = logs.filter((l) => l.msg === '[SMS] Sending message')
    expect(smsLogs.length).toBe(4)
  })

  test('bad expression → logs error but continues', async () => {
    const tree: DecisionTree = {
      entryPoint: 'c1',
      nodes: {
        c1: {
          id: 'c1',
          type: 'condition',
          expression: 'unknownVariable > 0',
          trueBranch: 'sms1',
        },
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+1',
          message: 'Should not send',
        },
      },
    }

    await new DecisionTreeExecutor(tree, {
      logger: mockLogger,
      variables: {},
    }).run()

    expect(
      logs.some(
        (l) => l.level === 'error' && l.msg === 'Expression evaluation failed'
      )
    ).toBe(true)
    expect(logs.some((l) => l.msg === '[SMS] Sending message')).toBe(false) // not executed
    expect(
      logs.some((l) => l.msg === 'Decision tree execution completed')
    ).toBe(true)
  })

  test('.next chaining works', async () => {
    const tree: DecisionTree = {
      entryPoint: 'start',
      nodes: {
        start: {
          id: 'start',
          type: 'sendEmail',
          from: 'a',
          to: 'b',
          subject: '1',
          body: 'first',
          next: 'second',
        },
        second: {
          id: 'second',
          type: 'sendSms',
          phoneNumber: '+2',
          message: 'second',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    expect(logs.some((l) => l.msg === '[Email] Sending email')).toBe(true)
    expect(logs.some((l) => l.msg === '[SMS] Sending message')).toBe(true)
  })
})

// ─────────────────────────────────────────────────────────────
// ADDITIONAL ROBUST EXCEPTION & EDGE-CASE TESTS
// ─────────────────────────────────────────────────────────────

describe('DecisionTreeExecutor – Exception Handling & Edge Cases', () => {
  let mockLogger: Logger
  let logs: Array<{
    level: string
    msg: string
    meta?: Record<string, unknown>
  }>

  beforeEach(() => {
    logs = []
    mockLogger = {
      debug: jest.fn(),
      info: (msg: string, meta?: any) =>
        logs.push({ level: 'info', msg, meta }),
      warn: jest.fn(),
      error: (msg: string, meta?: any) =>
        logs.push({ level: 'error', msg, meta }),
    }
  })

  test('safeEval ExpressionError → caught and logged correctly', async () => {
    const tree: DecisionTree = {
      entryPoint: 'c1',
      nodes: {
        c1: {
          id: 'c1',
          type: 'condition',
          expression: 'user.isAdmin && secretVar',
          trueBranch: 'sms1',
        },
        sms1: { id: 'sms1', type: 'sendSms', phoneNumber: '+1', message: 'Hi' },
      },
    }

    await new DecisionTreeExecutor(tree, {
      logger: mockLogger,
      variables: { user: { isAdmin: true } },
    }).run()

    const errorLog = logs.find(
      (l) => l.level === 'error' && l.msg === 'Expression evaluation failed'
    )

    expect(errorLog).toBeTruthy()
    expect(errorLog?.meta).toMatchObject({
      expression: 'user.isAdmin && secretVar',
      availableVars: ['user'],
      code: 'EXPRESSION_ERROR',
    })
  })

  test('loop with times = 0 → executes zero times', async () => {
    const tree: DecisionTree = {
      entryPoint: 'loop1',
      nodes: {
        loop1: { id: 'loop1', type: 'loop', times: 0, subtreeRoot: 'sms1' },
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+1',
          message: 'Never sent',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    expect(logs.some((l) => l.msg === '[SMS] Sending message')).toBe(false)
    expect(logs.some((l) => l.msg === '[Loop] Starting')).toBe(true)
  })

  test('deep .next chain works even after false condition', async () => {
    const tree: DecisionTree = {
      entryPoint: 'start',
      nodes: {
        start: {
          id: 'start',
          type: 'condition',
          expression: 'false',
          falseBranch: 'sms1',
        },
        sms1: {
          id: 'sms1',
          type: 'sendSms',
          phoneNumber: '+1',
          message: 'Reached',
          next: 'email1',
        },
        email1: {
          id: 'email1',
          type: 'sendEmail',
          from: 'a@x.com',
          to: 'b@x.com',
          subject: 'Done',
          body: '',
        },
      },
    }

    await new DecisionTreeExecutor(tree, { logger: mockLogger }).run()

    expect(logs.some((l) => l.msg === '[SMS] Sending message')).toBe(true)
    expect(logs.some((l) => l.msg === '[Email] Sending email')).toBe(true)
  })
})
