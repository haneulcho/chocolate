import type { CodeExecutionResult, TestCase, TestResult } from './types'
import type { CodeExecutor } from './codeExecutor'

// 전역 코드 실행기 인스턴스
let codeExecutor: CodeExecutor | null = null

export class TestRunner {
  static async executeCode(code: string): Promise<CodeExecutionResult> {
    try {
      const executor = await this.ensureExecutor()

      return await executor.executeCode(code)
    } catch (error) {
      return {
        output: null,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
        success: false
      }
    }
  }

  static async runTests(testCases: TestCase[], code: string): Promise<TestResult> {
    try {
      const executor = await this.ensureExecutor()
      return await executor.runTests(code, testCases)
    } catch (error) {
      return {
        passed: 0,
        total: testCases.length,
        score: 0,
        details: [],
        error: error instanceof Error ? error.message : '알 수 없는 오류'
      }
    }
  }

  private static async ensureExecutor(): Promise<CodeExecutor> {
    if (!codeExecutor) {
      const module = await import('./codeExecutor')
      codeExecutor = new module.CodeExecutor()
    }
    return codeExecutor
  }
}
