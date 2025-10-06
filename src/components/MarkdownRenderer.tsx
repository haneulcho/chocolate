import type { ComponentType } from 'react'
import { useMemo } from 'react'
import { compileSync, runSync } from '@mdx-js/mdx'
import type { RunOptions } from '@mdx-js/mdx'
import { useMDXComponents } from '@mdx-js/react'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import { jsxDEV } from 'react/jsx-dev-runtime'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const Content = useMemo<ComponentType | null>(() => {
    if (!content.trim()) {
      return null
    }

    try {
      const compiled = compileSync(content, {
        outputFormat: 'function-body',
        development: import.meta.env.DEV
      })

      const runtime: RunOptions = {
        Fragment,
        jsx,
        jsxs,
        useMDXComponents
      }

      if (import.meta.env.DEV) {
        runtime.jsxDEV = jsxDEV
      }

      const evaluated = runSync(compiled, runtime) as { default?: ComponentType }

      return evaluated.default ?? null
    } catch (error) {
      console.error('MarkdownRenderer: MDX 파싱에 실패했습니다.', error)
      return null
    }
  }, [content])

  if (!Content) {
    return <div className={className}>{content}</div>
  }

  return (
    <div className={className}>
      <Content />
    </div>
  )
}
