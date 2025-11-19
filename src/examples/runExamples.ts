import { DecisionTree } from '../model/DecisionTree'
import { DecisionTreeService } from '../service/DecisionTreeService'

const christmasTree: DecisionTree = {
  entryPoint: 'cond1',
  nodes: {
    cond1: {
      id: 'cond1',
      type: 'condition',
      expression: 'date === "1.1.2025"',
      trueBranch: 'sms1',
    },
    sms1: {
      id: 'sms1',
      type: 'sendSms',
      phoneNumber: '+1234567890',
      message: 'Happy Christmas!',
    },
  },
}

const chainedTree: DecisionTree = {
  entryPoint: 'email1',
  nodes: {
    email1: {
      id: 'email1',
      type: 'sendEmail',
      from: 'no-reply@company.com',
      to: 'user@example.com',
      subject: 'Welcome',
      body: 'Thanks for signing up!',
      next: 'sms1',
    },
    sms1: {
      id: 'sms1',
      type: 'sendSms',
      phoneNumber: '+1234567890',
      message: 'Your account is ready!',
      next: 'email2',
    },
    email2: {
      id: 'email2',
      type: 'sendEmail',
      from: 'no-reply@company.com',
      to: 'user@example.com',
      subject: 'Next steps',
      body: 'Here’s what to do next...',
    },
  },
}

const loopTree: DecisionTree = {
  entryPoint: 'loop1',
  nodes: {
    loop1: {
      id: 'loop1',
      type: 'loop',
      times: 10,
      subtreeRoot: 'condInside',
    },
    condInside: {
      id: 'condInside',
      type: 'condition',
      expression: 'shouldSend',
      trueBranch: 'smsInside',
    },
    smsInside: {
      id: 'smsInside',
      type: 'sendSms',
      phoneNumber: '+1234567890',
      message: 'Optional message {{i}}',
    },
  },
}

export async function main() {
  console.log('Christmas Greeting')
  await DecisionTreeService.execute(christmasTree, {
    variables: { date: '1.1.2025' },
  })

  console.log('\nChained Actions')
  await DecisionTreeService.execute(chainedTree)

  console.log('\nLoop + Condition')
  await DecisionTreeService.execute(loopTree, {
    variables: { shouldSend: true },
  })
}
