import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { CodeEditor } from '../../src/components/CodeEditor'
import { TestRunner } from '../../src/lib/testRunner'
import { MDXGenerator } from '../../src/lib/mdxGenerator'
import type { Problem } from '../../src/lib/mdxParser'
import type { CodeExecutionResult, Difficulty, ProblemExample, TestCase, TestResult } from '../../src/lib/types'

function parseTestCases(rawCases: CreateFormTestCase[]): TestCase[] {
  const parsed: TestCase[] = []

  rawCases.forEach((testCase, index) => {
    const trimmedInput = testCase.input.trim()
    const trimmedExpected = testCase.expected.trim()

    if (!trimmedInput || !trimmedExpected) {
      return
    }

    let inputValue: unknown
    let expectedValue: unknown

    try {
      inputValue = JSON.parse(trimmedInput)
    } catch {
      throw new Error(`테스트 케이스 ${index + 1}의 입력이 올바른 JSON 형식이 아닙니다.`)
    }

    try {
      expectedValue = JSON.parse(trimmedExpected)
    } catch {
      throw new Error(`테스트 케이스 ${index + 1}의 예상 출력이 올바른 JSON 형식이 아닙니다.`)
    }

    if (!Array.isArray(inputValue)) {
      throw new Error(`테스트 케이스 ${index + 1}의 입력은 JSON 배열이어야 합니다.`)
    }

    parsed.push({
      input: inputValue as unknown[],
      expected: expectedValue
    })
  })

  return parsed
}

function formatExampleValue(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }

  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function buildExamplesFromTestCases(testCases: TestCase[]): ProblemExample[] {
  if (testCases.length === 0) {
    return []
  }

  return testCases.map((testCase, index) => {
    const inputValue = testCase.input.length === 1 ? testCase.input[0] : testCase.input

    return {
      title: `예시 ${index + 1}`,
      input: formatExampleValue(inputValue),
      output: formatExampleValue(testCase.expected),
      explanation: undefined,
    }
  })
}

export const Route = createFileRoute('/create')({
  component: CreateProblem,
})

interface CreateFormTestCase {
  input: string
  expected: string
}

interface CreateFormData {
  title: string
  description: string
  difficulty: Difficulty
  estimatedTime: number
  constraints: {
    timeComplexity: string
    spaceComplexity: string
    inputRange: string
  }
  testCases: CreateFormTestCase[]
  solution: string
}

function CreateProblem() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<CreateFormData>({
    title: '',
    description: '',
    difficulty: 'Easy',
    estimatedTime: 30,
    constraints: {
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      inputRange: '1 ≤ n ≤ 10^5'
    },
    testCases: [{ input: '', expected: '' }],
    solution: 'function solution() {\n  // TODO: 여기에 코드를 작성하세요\n  return null\n}\n'
  })

  const [executionResult, setExecutionResult] = useState<CodeExecutionResult | null>(null)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [isRunning, setIsRunning] = useState(false)

  const handleInputChange = <K extends keyof CreateFormData>(field: K, value: CreateFormData[K]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleConstraintChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      constraints: {
        ...prev.constraints,
        [field]: value
      }
    }))
  }

  const handleTestCaseChange = (index: number, field: keyof CreateFormTestCase, value: string) => {
    setFormData(prev => ({
      ...prev,
      testCases: prev.testCases.map((tc, i) => 
        i === index ? { ...tc, [field]: value } : tc
      )
    }))
  }

  const addTestCase = () => {
    setFormData(prev => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', expected: '' }]
    }))
  }

  const removeTestCase = (index: number) => {
    setFormData(prev => ({
      ...prev,
      testCases: prev.testCases.filter((_, i) => i !== index)
    }))
  }

  const handleExecuteCode = async () => {
    setIsExecuting(true)
    try {
      const result = await TestRunner.executeCode(formData.solution)
      setExecutionResult(result)
    } catch (error) {
      setExecutionResult({
        output: null,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
        success: false
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const handleTestSolution = async () => {
    setIsRunning(true)
    try {
      // 테스트 케이스를 파싱하여 실행
      const parsedTestCases = parseTestCases(formData.testCases)

      if (parsedTestCases.length === 0) {
        setTestResult({
          passed: 0,
          total: 0,
          score: 0,
          details: [],
          error: '유효한 테스트 케이스가 없습니다'
        })
        return
      }

      const result = await TestRunner.runTests(parsedTestCases, formData.solution)
      setTestResult(result)
    } catch (error) {
      setTestResult({
        passed: 0,
        total: 0,
        score: 0,
        details: [],
        error: error instanceof Error ? error.message : '알 수 없는 오류'
      })
    } finally {
      setIsRunning(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('제목과 설명을 입력해주세요.')
      return
    }

    if (formData.testCases.some(tc => !tc.input.trim() || !tc.expected.trim())) {
      alert('모든 테스트 케이스를 입력해주세요.')
      return
    }

    let parsedTestCases: TestCase[]
    try {
      parsedTestCases = parseTestCases(formData.testCases)
    } catch (error) {
      const message = error instanceof Error ? error.message : '테스트 케이스를 파싱하는 중 오류가 발생했습니다.'
      alert(message)
      return
    }

    const exampleEntries = buildExamplesFromTestCases(parsedTestCases)

    const newProblem: Problem = {
      id: formData.title.toLowerCase().replace(/\s+/g, '-'),
      ...formData,
      testCases: parsedTestCases,
      examples: exampleEntries,
    }

    // MDX 파일 다운로드
    MDXGenerator.downloadMDX(newProblem)
    
    navigate({ to: '/' })
  }

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Create</p>
        <h1 className="text-4xl font-semibold text-white">새 문제 만들기</h1>
        <p className="max-w-2xl text-sm text-slate-400">
          문제 설명부터 테스트 케이스까지 한 곳에서 완성해 보세요. 생성된 결과는 MDX 파일로 다운로드되어 프로젝트에 바로 추가할 수 있습니다.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 기본 정보 카드 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">기본 정보</h2>
              <p className="text-xs text-slate-400">문제의 핵심 메타데이터를 입력하세요.</p>
            </div>
            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-300">
              Step 01
            </span>
          </header>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">문제 제목</span>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                placeholder="예: Two Sum"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">난이도</span>
              <select
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value as Difficulty)}
                className="w-full appearance-none rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">예상 시간 (분)</span>
              <input
                type="number"
                value={formData.estimatedTime}
                onChange={(e) => handleInputChange('estimatedTime', parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                min="1"
              />
            </label>
          </div>
        </section>

        {/* 문제 설명 카드 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">문제 설명</h2>
              <p className="text-xs text-slate-400">마크다운 문법을 사용해 문제를 상세히 기술하세요.</p>
            </div>
            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-300">
              Step 02
            </span>
          </header>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={6}
            className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
            placeholder="문제를 자세히 설명해주세요..."
          />
        </section>

        {/* 제약사항 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">제약사항</h2>
            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-[0.35em] text-slate-300">
              Step 03
            </span>
          </header>
          <div className="grid gap-5 md:grid-cols-3">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">시간 복잡도</span>
              <input
                type="text"
                value={formData.constraints.timeComplexity}
                onChange={(e) => handleConstraintChange('timeComplexity', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                placeholder="O(n)"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">공간 복잡도</span>
              <input
                type="text"
                value={formData.constraints.spaceComplexity}
                onChange={(e) => handleConstraintChange('spaceComplexity', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                placeholder="O(1)"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-200">입력 범위</span>
              <input
                type="text"
                value={formData.constraints.inputRange}
                onChange={(e) => handleConstraintChange('inputRange', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                placeholder="1 ≤ n ≤ 10^5"
              />
            </label>
          </div>
        </section>

        {/* 테스트 케이스 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">테스트 케이스</h2>
              <p className="text-xs text-slate-400">JSON 형태로 입력과 예상 출력을 작성하세요.</p>
            </div>
            <button
              type="button"
              onClick={addTestCase}
              className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-500/30"
            >
              + 테스트 추가
            </button>
          </div>
          <div className="space-y-4">
            {formData.testCases.map((testCase, index) => (
              <div key={index} className="grid gap-4 rounded-2xl border border-slate-800/70 bg-slate-900/80 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <label className="flex flex-col space-y-2">
                  <span className="text-xs font-medium text-slate-300">입력 {index + 1}</span>
                  <input
                    type="text"
                    value={testCase.input}
                    onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                    placeholder='[2, 7, 11, 15], 9'
                  />
                </label>
                <label className="flex flex-col space-y-2">
                  <span className="text-xs font-medium text-slate-300">예상 출력 {index + 1}</span>
                  <input
                    type="text"
                    value={testCase.expected}
                    onChange={(e) => handleTestCaseChange(index, 'expected', e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
                    placeholder='[0, 1]'
                  />
                </label>
                {formData.testCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTestCase(index)}
                    className="mt-6 inline-flex items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:border-rose-300/60 hover:bg-rose-500/30"
                  >
                    제거
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 솔루션 코드 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">솔루션 코드</h2>
              <p className="text-xs text-slate-400">기본 템플릿에 맞게 solution 함수를 작성하세요.</p>
            </div>
            <button
              type="button"
              onClick={() => handleInputChange('solution', 'function solution() {\n  // TODO: 여기에 코드를 작성하세요\n  return null\n}\n')}
              className="rounded-full border border-slate-200/40 bg-slate-100/10 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-300/60 hover:bg-indigo-500/30 hover:text-white"
            >
              템플릿 초기화
            </button>
          </div>
          <CodeEditor
            value={formData.solution}
            onChange={(value) => handleInputChange('solution', value)}
            height="320px"
            header={<span>function solution(...)</span>}
          />
        </section>

        {/* 코드 실행 섹션 */}
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/50 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">코드 실행 & 테스트</h2>
              <p className="text-xs text-slate-400">solution 함수가 정상적으로 동작하는지 즉시 검증합니다.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExecuteCode}
                disabled={isExecuting || !formData.solution.trim()}
                className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isExecuting ? '실행 중...' : '코드 실행'}
              </button>
              <button
                type="button"
                onClick={handleTestSolution}
                disabled={isRunning || !formData.solution.trim()}
                className="rounded-full border border-indigo-400/40 bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-200 transition hover:border-indigo-300/60 hover:bg-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRunning ? '테스트 중...' : '테스트 실행'}
              </button>
            </div>
          </div>

          {executionResult && (
            <div className="mt-4 space-y-3">
              <div className={`rounded-xl border px-4 py-3 text-sm ${
                executionResult.success
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}>
                <div className="font-semibold">
                  {executionResult.success ? 'solution 함수가 정상적으로 실행되었습니다.' : executionResult.error}
                </div>
                {executionResult.success &&
                  executionResult.output !== undefined &&
                  executionResult.output !== null && (
                  <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs text-slate-700">
                    {typeof executionResult.output === 'object'
                      ? JSON.stringify(executionResult.output, null, 2)
                      : String(executionResult.output)}
                  </pre>
                )}
              </div>

              {testResult && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1">
                      <span className={testResult.passed === testResult.total ? 'h-2 w-2 rounded-full bg-emerald-400' : 'h-2 w-2 rounded-full bg-rose-400'} />
                      {testResult.passed}/{testResult.total} 통과
                    </span>
                    <span className="flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1 text-indigo-200">
                      점수 {testResult.score}/100
                    </span>
                  </div>

                  {testResult.error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {testResult.error}
                    </div>
                  )}

                  {testResult.details && (
                    <div className="space-y-2">
                      {testResult.details.map((detail, index) => (
                        <div
                          key={index}
                          className={`rounded-xl border px-4 py-3 text-xs font-mono ${
                            detail.passed
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">케이스 {index + 1}</span>
                            <span>{detail.passed ? '통과' : '실패'}</span>
                          </div>
                          <div className="mt-2 grid gap-1">
                            <span>입력: {JSON.stringify(detail.input)}</span>
                            <span>예상: {JSON.stringify(detail.expected)}</span>
                            <span>실제: {JSON.stringify(detail.actual)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate({ to: '/' })}
            className="rounded-full border border-slate-600 px-5 py-2 text-sm font-semibold text-slate-300 transition hover:border-slate-400 hover:text-white"
          >
            취소
          </button>
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-500 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:shadow-sky-500/40"
          >
            MDX 파일 다운로드
          </button>
        </div>
      </form>
    </div>
  )
}
