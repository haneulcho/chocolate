export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface TestCase {
  input: unknown[]
  expected: unknown
}

export interface TestRunDetail {
  input: unknown[]
  expected: unknown
  actual: unknown
  passed: boolean
}

export interface TestResult {
  passed: number
  total: number
  score: number
  details: TestRunDetail[]
  error?: string
}

export interface CodeExecutionResult {
  output: unknown
  error?: string
  success: boolean
}

export interface ProblemExample {
  title?: string
  input?: string
  output?: string
  explanation?: string
}
