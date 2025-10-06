import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { MDXParser } from '../../src/lib/mdxParser'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const problems = useMemo(() => MDXParser.getAllProblems(), [])

  const difficultyBadge = (difficulty: string) => {
    const palette: Record<string, string> = {
      Easy: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40',
      Medium: 'bg-amber-500/20 text-amber-200 border border-amber-400/40',
      Hard: 'bg-rose-500/20 text-rose-200 border border-rose-400/40',
    }
    return palette[difficulty] ?? 'bg-slate-700/40 text-slate-200 border border-slate-600/50'
  }

  const excerpt = (value: string) => {
    const stripped = value.replace(/[#>*_`~\-]/g, '').replace(/\s+/g, ' ').trim()
    return stripped.length > 120 ? `${stripped.slice(0, 120)}…` : stripped
  }

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Challenge</p>
          <h1 className="text-4xl font-semibold text-white">오늘의 알고리즘 연습</h1>
          <p className="text-sm text-slate-400">
            다양한 난이도의 JavaScript 코딩 테스트 문제를 풀면서 사고력을 확장해 보세요.
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:shadow-sky-500/40"
        >
          + 새 문제 만들기
        </Link>
      </header>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {problems.map((problem) => (
          <Link
            key={problem.id}
            to="/problem/$problemId"
            params={{ problemId: problem.id }}
            className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40 transition hover:-translate-y-1 hover:border-indigo-400/60 hover:bg-slate-900/90"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-cyan-500/10 opacity-0 transition group-hover:opacity-100" />
            <div className="relative flex h-full flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-xl font-semibold text-white">{problem.title}</h3>
                  <p className="text-sm text-slate-400">{excerpt(problem.description)}</p>
                </div>
                <span className={`ml-4 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] ${difficultyBadge(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-3 text-xs font-medium text-slate-400">
                <span className="flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  예상 {problem.estimatedTime}분
                </span>
                <span className="flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1">
                  테스트 {problem.testCases.length}개
                </span>
              </div>

              <div className="flex items-center justify-end text-slate-500 group-hover:text-indigo-400">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {problems.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/60 bg-slate-900/60 p-16 text-center">
          <p className="text-slate-400">아직 등록된 문제가 없습니다.</p>
          <Link
            to="/create"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition hover:shadow-violet-500/40"
          >
            첫 번째 문제 만들기
          </Link>
        </div>
      )}
    </div>
  )
}
