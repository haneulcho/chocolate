import type { CodeExecutionResult, TestCase, TestResult } from './types'

// Web Worker에서 실행될 코드 실행기
export class CodeExecutor {
  private worker: Worker | null = null

  constructor() {
    this.createWorker()
  }

  private createWorker() {
    // Web Worker 코드를 문자열로 생성
    const workerCode = `
      // 깊은 비교 함수
      function deepEqual(a, b) {
        if (a === b) return true
        if (a == null || b == null) return false
        if (typeof a !== typeof b) return false
        
        if (Array.isArray(a) && Array.isArray(b)) {
          if (a.length !== b.length) return false
          for (let i = 0; i < a.length; i++) {
            if (!deepEqual(a[i], b[i])) return false
          }
          return true
        }
        
        if (typeof a === 'object') {
          const keysA = Object.keys(a)
          const keysB = Object.keys(b)
          if (keysA.length !== keysB.length) return false
          for (let key of keysA) {
            if (!keysB.includes(key)) return false
            if (!deepEqual(a[key], b[key])) return false
          }
          return true
        }
        
        return false
      }

      // 시간 복잡도 보너스 계산
      function calculateTimeComplexityBonus(code) {
        const codeLower = code.toLowerCase()
        
        const nestedLoops = (codeLower.match(/for\\s*\\([^)]*\\)\\s*{[^}]*for\\s*\\([^)]*\\)/g) || []).length
        const singleLoops = (codeLower.match(/for\\s*\\([^)]*\\)/g) || []).length - nestedLoops
        const recursion = (codeLower.match(/function\\s+\\w+.*\\w+\\s*\\(/g) || []).length
        const sorting = codeLower.includes('sort')
        
        let bonus = 0
        
        if (nestedLoops > 0) {
          bonus -= 10
        } else if (singleLoops > 0 && !sorting) {
          bonus += 5
        } else if (sorting) {
          bonus += 2
        } else if (recursion > 0) {
          bonus += 3
        }
        
        return bonus
      }

      function cloneValue(value) {
        if (value === null || typeof value !== 'object') {
          return value
        }

        if (typeof structuredClone === 'function') {
          try {
            return structuredClone(value)
          } catch (error) {
            // fall through to JSON clone
          }
        }

        try {
          return JSON.parse(JSON.stringify(value))
        } catch (error) {
          return value
        }
      }

      // Web Worker 내부에서 실행되는 코드
      self.onmessage = async function(e) {
        const { code, id, type, testCases } = e.data

        const buildSolution = () => {
          const solutionFactory = \`
            (() => {
              \${code}
              if (typeof solution !== 'function') {
                throw new Error('solution 함수가 정의되지 않았습니다.')
              }
              return solution;
            })()
          \`
          return eval(solutionFactory)
        }

        try {
          if (type === 'execute') {
            const logs = []
            const originalConsoleLog = console.log

            console.log = (...args) => {
              logs.push(...args)
            }

            try {
              buildSolution()
              console.log = originalConsoleLog

              self.postMessage({
                id,
                success: true,
                output: logs.length > 0
                  ? (logs.length === 1 ? logs[0] : logs)
                  : 'solution 함수가 정상적으로 정의되었습니다.'
              })
            } catch (error) {
              console.log = originalConsoleLog
              throw error
            }
          } else if (type === 'test') {
            const solutionFn = buildSolution()
            const details = []
            let passed = 0

            for (let i = 0; i < testCases.length; i++) {
              const testCase = testCases[i]
              try {
                const args = Array.isArray(testCase.input)
                  ? testCase.input.map((value) => cloneValue(value))
                  : [cloneValue(testCase.input)]

                const result = solutionFn(...args)
                const actual = typeof result === 'undefined' ? args[0] : result
                const isEqual = deepEqual(actual, testCase.expected)

                details.push({
                  input: testCase.input,
                  expected: testCase.expected,
                  actual,
                  passed: isEqual
                })

                if (isEqual) {
                  passed++
                }
              } catch (error) {
                details.push({
                  input: testCase.input,
                  expected: testCase.expected,
                  actual: error && error.message ? error.message : 'Error',
                  passed: false
                })
              }
            }

            const baseScore = Math.round((passed / testCases.length) * 100)
            const timeComplexityBonus = calculateTimeComplexityBonus(code)
            const finalScore = Math.min(100, baseScore + timeComplexityBonus)

            self.postMessage({
              id,
              success: true,
              result: {
                passed,
                total: testCases.length,
                score: finalScore,
                details
              }
            })
          }
        } catch (error) {
          self.postMessage({
            id,
            success: false,
            error: error && error.message ? error.message : '알 수 없는 오류'
          })
        }
      }
    `

    // Blob URL을 생성하여 Worker 생성
    const blob = new Blob([workerCode], { type: 'application/javascript' })
    const workerUrl = URL.createObjectURL(blob)
    this.worker = new Worker(workerUrl)
    
    // Worker 정리
    this.worker.addEventListener('error', (error) => {
      console.error('Worker error:', error)
    })
  }

  async executeCode(code: string): Promise<CodeExecutionResult> {
    return new Promise((resolve) => {
      if (!this.worker) {
        resolve({
          output: null,
          error: 'Worker가 초기화되지 않았습니다',
          success: false
        })
        return
      }

      const id = Math.random().toString(36).substr(2, 9)
      
      const handleMessage = (e: MessageEvent) => {
        if (e.data.id === id) {
          this.worker?.removeEventListener('message', handleMessage)
          resolve({
            output: e.data.output,
            error: e.data.error,
            success: e.data.success
          })
        }
      }

      this.worker.addEventListener('message', handleMessage)
      this.worker.postMessage({ code, id, type: 'execute' })

      // 타임아웃 설정 (5초)
      setTimeout(() => {
        this.worker?.removeEventListener('message', handleMessage)
        resolve({
          output: null,
          error: '실행 시간 초과',
          success: false
        })
      }, 5000)
    })
  }

  async runTests(code: string, testCases: TestCase[]): Promise<TestResult> {
    return new Promise((resolve) => {
      if (!this.worker) {
        resolve({
          passed: 0,
          total: 0,
          score: 0,
          details: [],
          error: 'Worker가 초기화되지 않았습니다'
        })
        return
      }

      const id = Math.random().toString(36).substr(2, 9)
      
      const handleMessage = (e: MessageEvent) => {
        if (e.data.id === id) {
          this.worker?.removeEventListener('message', handleMessage)
          if (e.data.success) {
            resolve(e.data.result as TestResult)
          } else {
            resolve({
              passed: 0,
              total: testCases.length,
              score: 0,
              details: [],
              error: e.data.error
            })
          }
        }
      }

      this.worker.addEventListener('message', handleMessage)
      this.worker.postMessage({ code, id, type: 'test', testCases })

      // 타임아웃 설정 (10초)
      setTimeout(() => {
        this.worker?.removeEventListener('message', handleMessage)
        resolve({
          passed: 0,
          total: testCases.length,
          score: 0,
          details: [],
          error: '테스트 실행 시간 초과'
        })
      }, 10000)
    })
  }

  destroy() {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }
}
