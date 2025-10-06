import type { Difficulty, TestCase, ProblemExample } from './types'

const FRONT_MATTER_REGEX = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/
const SOLUTION_SECTION_REGEX = /##\s*솔루션[\s\S]*/i
const CONSTRAINTS_SECTION_REGEX = /##\s*제약사항[\s\S]*?(?=(\n##\s)|$)/gi
const EXAMPLE_SECTION_REGEX = /##\s*예시[\s\S]*?(?=(\n##\s)|$)/gi
const LEADING_HEADING_REGEX = /^\s*#\s+[^\n]+\n?/

export interface ProblemMetadata {
  id: string
  title: string
  difficulty: Difficulty
  estimatedTime: number
  constraints: {
    timeComplexity: string
    spaceComplexity: string
    inputRange: string
  }
  testCases: TestCase[]
}

export interface Problem extends ProblemMetadata {
  description: string
  solution: string
  examples: ProblemExample[]
}

const problemModules = import.meta.glob('../data/problems/*.mdx', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>

function extractFrontMatter(content: string): { metadata: ProblemMetadata; body: string } {
  const match = content.match(FRONT_MATTER_REGEX)
  if (!match) {
    throw new Error('MDX content is missing a front matter block.')
  }

  const [, rawFrontMatter, body] = match
  const metadata = parseMetadata(rawFrontMatter)
  return { metadata, body }
}

function parseMetadata(frontMatter: string): ProblemMetadata {
  const lines = frontMatter.split(/\r?\n/)

  const baseConstraints = {
    timeComplexity: '',
    spaceComplexity: '',
    inputRange: ''
  }

  const metadata: Partial<ProblemMetadata> & {
    constraints: Partial<ProblemMetadata['constraints']>
    testCases: Array<Record<string, unknown>>
  } = {
    constraints: { ...baseConstraints },
    testCases: []
  }

  let currentSection: 'constraints' | 'testCases' | null = null
  let currentTestCase: Record<string, unknown> | null = null

  for (const line of lines) {
    if (!line.trim()) continue

    const indent = countIndent(line)
    const trimmed = line.trim()

    if (indent === 0) {
      currentSection = null
      currentTestCase = null

      if (trimmed.endsWith(':')) {
        const sectionKey = trimmed.slice(0, -1)
        if (sectionKey === 'constraints' || sectionKey === 'testCases') {
          currentSection = sectionKey
        }
        continue
      }

      const [key, rawValue] = splitKeyValue(trimmed)
      ;(metadata as Record<string, unknown>)[key] = parseScalar(rawValue)
      continue
    }

    if (indent === 2 && currentSection === 'constraints') {
      const [key, rawValue] = splitKeyValue(trimmed)
      ;(metadata.constraints as Record<string, unknown>)[key] = parseScalar(rawValue)
      continue
    }

    if (currentSection === 'testCases') {
      if (indent === 2 && trimmed.startsWith('- ')) {
        const rest = trimmed.slice(2).trim()
        const [key, rawValue] = splitKeyValue(rest)
        currentTestCase = { [key]: parseScalar(rawValue) }
        metadata.testCases.push(currentTestCase)
        continue
      }

      if (indent === 4 && currentTestCase) {
        const [key, rawValue] = splitKeyValue(trimmed)
        currentTestCase[key] = parseScalar(rawValue)
        continue
      }
    }
  }

  const constraints = metadata.constraints as ProblemMetadata['constraints']
  const rawTestCases = metadata.testCases || []
  const testCases: ProblemMetadata['testCases'] = rawTestCases.map((testCase) => {
    if (!('input' in testCase)) {
      throw new Error('Test case entry is missing an input field.')
    }

    if (!('expected' in testCase)) {
      throw new Error('Test case entry is missing an expected field.')
    }

    const inputValue = Array.isArray(testCase.input)
      ? (testCase.input as unknown[])
      : [testCase.input]

    return {
      input: inputValue,
      expected: testCase.expected
    }
  })

  const estimatedTime = Number(metadata.estimatedTime)

  if (Number.isNaN(estimatedTime)) {
    throw new Error('Front matter estimatedTime must be a valid number.')
  }

  const difficulty = metadata.difficulty
  if (difficulty !== 'Easy' && difficulty !== 'Medium' && difficulty !== 'Hard') {
    throw new Error('Front matter difficulty must be one of Easy, Medium, or Hard.')
  }

  if (!metadata.id || !metadata.title || metadata.estimatedTime == null) {
    throw new Error('Front matter is missing required problem fields.')
  }

  return {
    id: metadata.id,
    title: metadata.title,
    difficulty,
    estimatedTime,
    constraints,
    testCases
  }
}

function parseScalar(rawValue: string): unknown {
  const value = rawValue.trim()

  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1)
  }

  if (value === 'true' || value === 'false') {
    return value === 'true'
  }

  if (value === 'null') {
    return null
  }

  if (value && /^-?\d+(\.\d+)?$/.test(value)) {
    return Number(value)
  }

  if ((value.startsWith('[') && value.endsWith(']')) || (value.startsWith('{') && value.endsWith('}'))) {
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  }

  return value
}

function splitKeyValue(line: string): [string, string] {
  const separatorIndex = line.indexOf(':')
  if (separatorIndex === -1) {
    throw new Error(`Invalid front matter line: ${line}`)
  }

  const key = line.slice(0, separatorIndex).trim()
  const value = line.slice(separatorIndex + 1).trim()
  return [key, value]
}

function countIndent(line: string): number {
  let indent = 0
  while (indent < line.length && line[indent] === ' ') {
    indent += 1
  }
  return indent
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

export class MDXParser {
  private static cache: Map<string, Problem> | null = null

  private static ensureCache(): void {
    if (this.cache) {
      return
    }

    this.cache = new Map()

    for (const content of Object.values(problemModules)) {
      const problem = this.parseProblem(content)
      this.cache.set(problem.id, problem)
    }
  }

  static getAllProblems(): Problem[] {
    this.ensureCache()
    return Array.from(this.cache!.values())
  }

  static getProblemById(id: string): Problem | null {
    this.ensureCache()
    return this.cache!.get(id) ?? null
  }

  private static parseProblem(content: string): Problem {
    const { metadata, body } = extractFrontMatter(content)
    const markdownContent = body

    // 코드 블록에서 솔루션 추출
    const solutionMatch = markdownContent.match(/```javascript\n([\s\S]*?)\n```/)
    const solution = solutionMatch ? solutionMatch[1].trim() : ''
    
    // 마크다운에서 솔루션 코드 블록 제거하여 설명만 추출
    const description = markdownContent
      .replace(/```javascript\n[\s\S]*?\n```/g, '')
      .replace(SOLUTION_SECTION_REGEX, '')
      .replace(CONSTRAINTS_SECTION_REGEX, '')
      .replace(EXAMPLE_SECTION_REGEX, '')
      .replace(LEADING_HEADING_REGEX, '')
      .trim()

    const examples: ProblemExample[] = metadata.testCases.map((testCase, index) => {
      const inputValue = testCase.input.length === 1 ? testCase.input[0] : testCase.input

      return {
        title: `예시 ${index + 1}`,
        input: formatExampleValue(inputValue),
        output: formatExampleValue(testCase.expected),
        explanation: undefined,
      }
    })

    return {
      id: metadata.id,
      title: metadata.title,
      difficulty: metadata.difficulty,
      estimatedTime: metadata.estimatedTime,
      constraints: metadata.constraints,
      testCases: metadata.testCases,
      description,
      solution,
      examples,
    }
  }

  static getProblemIds(): string[] {
    this.ensureCache()
    return Array.from(this.cache!.keys())
  }
}
