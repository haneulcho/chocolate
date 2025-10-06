import { Editor } from '@monaco-editor/react'
import type { ReactNode } from 'react'

interface CodeEditorProps {
  value: string
  onChange?: (value: string) => void
  height?: string
  language?: string
  readOnly?: boolean
  className?: string
  borderless?: boolean
  header?: ReactNode
  tone?: 'light' | 'dark'
}

export function CodeEditor({
  value,
  onChange,
  height = '300px',
  language = 'javascript',
  readOnly = false,
  className = '',
  borderless = false,
  header,
  tone = 'dark'
}: CodeEditorProps) {
  const toneStyles = tone === 'light'
    ? {
        wrapper: 'border border-slate-200 bg-slate-50/95 text-slate-800 shadow-sm',
        header: 'border-b border-slate-200 bg-white/80 text-slate-500',
      }
    : {
        wrapper: 'border border-slate-900 bg-slate-950/95 text-slate-100 shadow-lg shadow-slate-900/40',
        header: 'border-b border-slate-800 bg-slate-900/90 text-slate-300',
      }

  const wrapperClassName = [
    toneStyles.wrapper,
    borderless ? 'border-0' : '',
    'relative rounded-xl overflow-hidden backdrop-blur-sm',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={wrapperClassName}>
      {header && (
        <div className={`flex items-center justify-between px-4 py-2 text-[11px] font-medium uppercase tracking-[0.3em] ${toneStyles.header}`}>
          {header}
        </div>
      )}
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={onChange ? (nextValue) => onChange(nextValue || '') : undefined}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 22,
          letterSpacing: 0.2,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          wordWrap: 'on',
          folding: true,
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 3,
          renderLineHighlight: 'line',
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          },
          readOnly,
        }}
      />
    </div>
  )
}
