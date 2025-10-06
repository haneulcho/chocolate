import type { Problem } from './mdxParser'

export class MDXGenerator {
  static generateProblemMDX(problem: Problem): string {
    const formattedExamples = problem.testCases.length > 0
      ? problem.testCases
          .map((testCase, index) => {
            const inputValue = testCase.input.length === 1 ? testCase.input[0] : testCase.input
            const inputLine = this.formatExampleValue(inputValue)
            const outputLine = this.formatExampleValue(testCase.expected)

            return [
              `### 예시 ${index + 1}`,
              `- **입력:** ${inputLine}`,
              `- **출력:** ${outputLine}`
            ].join('\n')
          })
          .join('\n\n')
      : '- **입력:** 예시 입력을 추가하세요.\n- **출력:** 예시 출력을 추가하세요.'

    const solutionBody = problem.solution?.trim() || 'function solution() {\n  // 솔루션을 작성해주세요\n}\n'

    const frontmatter = `---
id: "${problem.id}"
title: "${problem.title}"
difficulty: "${problem.difficulty}"
estimatedTime: ${problem.estimatedTime}
constraints:
  timeComplexity: "${problem.constraints.timeComplexity}"
  spaceComplexity: "${problem.constraints.spaceComplexity}"
  inputRange: "${problem.constraints.inputRange}"
testCases:
${problem.testCases.map(tc => `  - input: ${JSON.stringify(tc.input)}
    expected: ${JSON.stringify(tc.expected)}`).join('\n')}
---

# ${problem.title}

${problem.description.trim()}

## 예시

${formattedExamples}

## 제약사항

- 시간 복잡도: ${problem.constraints.timeComplexity}
- 공간 복잡도: ${problem.constraints.spaceComplexity}
- 입력 범위: ${problem.constraints.inputRange}

## 솔루션

\`\`\`javascript
${solutionBody}
\`\`\`
`

    return frontmatter
  }

  static downloadMDX(problem: Problem): void {
    const mdxContent = this.generateProblemMDX(problem)
    const blob = new Blob([mdxContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)

    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${problem.id}.mdx`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  }

  private static formatExampleValue(value: unknown): string {
    if (typeof value === 'string') {
      return value
    }

    try {
      return JSON.stringify(value, null, 2)
    } catch {
      return String(value)
    }
  }
}
