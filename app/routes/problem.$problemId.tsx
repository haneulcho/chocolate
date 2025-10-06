import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { CodeEditor } from '../../src/components/CodeEditor'
import { MarkdownRenderer } from '../../src/components/MarkdownRenderer'
import { TestRunner } from '../../src/lib/testRunner'
import { MDXParser } from '../../src/lib/mdxParser'
import type { CodeExecutionResult, TestResult } from '../../src/lib/types'

export const Route = createFileRoute('/problem/$problemId')({
  component: ProblemDetail,
})

function ProblemDetail() {
  const { problemId } = Route.useParams()
  const navigate = useNavigate()
  const [code, setCode] = useState('function solution() {\n  // TODO: 여기에 코드를 작성하세요\n  return null\n}\n')
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [executionResult, setExecutionResult] = useState<CodeExecutionResult | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [isSolutionOpen, setIsSolutionOpen] = useState(false)

  const problem = useMemo(() => MDXParser.getProblemById(problemId), [problemId])
  const hasExamples = problem?.examples && problem.examples.length > 0

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">문제를 찾을 수 없습니다.</p>
          <button
            onClick={() => navigate({ to: '/' })}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  const runEvaluation = useCallback(async () => {
    setIsExecuting(true)
    try {
      const execution = await TestRunner.executeCode(code)
      setExecutionResult(execution)

      if (execution.success) {
        const tests = await TestRunner.runTests(problem.testCases, code)
        setTestResult(tests)
      } else {
        setTestResult(null)
      }
    } catch (error) {
      setExecutionResult({
        output: null,
        error: error instanceof Error ? error.message : '알 수 없는 오류',
        success: false
      })
      setTestResult(null)
    } finally {
      setIsExecuting(false)
    }
  }, [code, problem.testCases])

  const handleCopySolution = useCallback(() => {
    if (typeof navigator === 'undefined' || !problem.solution) return
    void navigator.clipboard?.writeText(problem.solution).catch(() => {
      /* ignore */
    })
  }, [problem.solution])

  const toggleSolutionVisibility = () => {
    setIsSolutionOpen((prev) => !prev)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* 문제 설명 */}
      <div className="space-y-8 rounded-2xl border border-slate-200/70 bg-white/80 p-8 shadow-xl shadow-slate-200/40 backdrop-blur">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">문제</p>
          <h1 className="text-3xl font-semibold text-slate-900">{problem.title}</h1>
        </div>
        <MarkdownRenderer
          content={problem.description}
          className="prose max-w-none text-gray-700"
        />

        {hasExamples && (
          <div className="mt-8">
            <h3 className="text-base font-semibold text-slate-800">예시</h3>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              {problem.examples.map((example, index) => (
                <div
                  key={example.title ?? index}
                  className="group rounded-xl border border-slate-200 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.35em] text-indigo-500">
                    <span>예시 {index + 1}</span>
                    {example.title && <span className="text-indigo-300">{example.title}</span>}
                  </div>
                  <div className="mt-3 space-y-3 text-sm text-slate-700">
                    {example.input && (
                      <div>
                        <p className="font-medium text-slate-800">입력</p>
                        <pre className="mt-2 whitespace-pre-wrap break-words overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-800 shadow-inner ring-1 ring-slate-200">{example.input}</pre>
                      </div>
                    )}
                    {example.output && (
                      <div>
                        <p className="font-medium text-slate-800">출력</p>
                        <pre className="mt-2 whitespace-pre-wrap break-words overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-800 shadow-inner ring-1 ring-slate-200">{example.output}</pre>
                      </div>
                    )}
                    {example.explanation && (
                      <div>
                        <p className="font-medium text-slate-800">설명</p>
                        <p className="mt-2 whitespace-pre-wrap break-words text-slate-600">
                          {example.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50/80 p-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">제약사항</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li className="flex gap-3"><span className="text-slate-500">시간 복잡도</span><span className="font-medium text-slate-900">{problem.constraints.timeComplexity}</span></li>
            <li className="flex gap-3"><span className="text-slate-500">공간 복잡도</span><span className="font-medium text-slate-900">{problem.constraints.spaceComplexity}</span></li>
            <li className="flex gap-3"><span className="text-slate-500">입력 범위</span><span className="font-medium text-slate-900">{problem.constraints.inputRange}</span></li>
          </ul>
        </div>

        {problem.solution && (
          <div className="mt-6">
            <button
              type="button"
              onClick={toggleSolutionVisibility}
              className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900 hover:bg-gray-100"
            >
              <span>해답 보기</span>
              <svg
                className={`h-4 w-4 text-gray-500 transition-transform ${isSolutionOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 8.5L10 13.5L15 8.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {isSolutionOpen && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-white/80 p-4 shadow-lg shadow-slate-200/50">
                <CodeEditor
                  value={problem.solution}
                  height="320px"
                  language="javascript"
                  readOnly
                  borderless
                  header={
                    <div className="flex w-full items-center justify-between text-[11px] tracking-[0.2em]">
                      <span>Solution Code</span>
                      <button
                        type="button"
                        onClick={handleCopySolution}
                        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        복사
                      </button>
                    </div>
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 코드 에디터 및 실행 */}
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/40">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">에디터</p>
              <h2 className="text-xl font-semibold text-slate-900">코드 작성</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!problem.solution) return
                setCode(problem.solution)
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
            >
              해답 복사
            </button>
          </div>
          <CodeEditor
            value={code}
            onChange={setCode}
            height="420px"
            header={<span>function solution(...)</span>}
          />
        </div>

        {/* 코드 실행 섹션 */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/40">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">검증</p>
              <h2 className="text-xl font-semibold text-slate-900">코드 실행 결과</h2>
            </div>
            <button
              onClick={runEvaluation}
              disabled={isExecuting || !code.trim()}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:shadow-emerald-500/35 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExecuting ? '검증 중...' : '코드 실행'}
            </button>
          </div>

          {executionResult && (
            <div className="space-y-4">
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  executionResult.success
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <div className="font-semibold">
                  {executionResult.success ? 'solution 함수가 정상적으로 정의되었습니다.' : executionResult.error}
                </div>
                {executionResult.success &&
                  executionResult.output !== undefined &&
                  executionResult.output !== null && (
                    <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs">
                      {typeof executionResult.output === 'object'
                        ? JSON.stringify(executionResult.output, null, 2)
                        : String(executionResult.output)}
                    </pre>
                  )}
              </div>

              {testResult && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div>
                      <span className="font-medium text-slate-500">통과</span>{' '}
                      <span className={testResult.passed === testResult.total ? 'text-emerald-600' : 'text-rose-600'}>
                        {testResult.passed}/{testResult.total}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-500">점수</span>{' '}
                      <span className="text-indigo-600">{testResult.score}/100</span>
                    </div>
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
        </div>

        <div className="flex justify-end">
          <button
            onClick={runEvaluation}
            disabled={isExecuting || !code.trim()}
            className="rounded-full border border-slate-300 bg-white px-6 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExecuting ? '검증 중...' : '결과 제출'}
          </button>
        </div>
      </div>
    </div>
  )
}
