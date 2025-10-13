# Coding Test Lab, Chocolate

## 개요
Coding Test Lab은 JavaScript 알고리즘 문제를 연습하고 직접 문제를 제작할 수 있는 인터랙티브 웹 애플리케이션입니다. TanStack Router로 구성된 문제 목록과 상세 화면, Monaco 에디터 기반 코드 실행기, Web Worker를 활용한 테스트 러너가 하나의 흐름으로 연결되어 빠른 피드백을 제공합니다.

## 주요 기능
- 문제 목록에서 난이도, 예상 소요 시간, 테스트 케이스 수를 미리 확인하고 원하는 문제로 이동
- 문제 상세 화면에서 설명/예시/제약사항을 확인하면서 Monaco 에디터로 코드 작성 및 즉시 실행
- Web Worker 기반 테스트 러너로 작성한 코드를 안전하게 검증하고 점수, 케이스별 결과 확인
- 문제 생성 페이지에서 마크다운 설명·테스트 케이스·솔루션까지 작성 후 MDX 파일로 다운로드
- MDX 파서를 통해 `src/data/problems/*.mdx`에 있는 문제 데이터를 정적으로 로드하고 캐시

## 기술 스택
- React 19, TypeScript, Vite
- TanStack Router & React Query
- Tailwind CSS 4
- Monaco Editor (@monaco-editor/react)
- MDX 파이프라인 (@mdx-js/mdx, @mdx-js/react)

## 프로젝트 구조
```text
app/
  routes/             // TanStack Router 라우트 파일 (__root, index, create, problem.$problemId)
  routeTree.gen.ts    // 라우터 제너레이터가 생성하는 라우트 트리
public/               // 정적 리소스
src/
  App.tsx             // QueryClientProvider + RouterProvider로 초기 렌더 구성
  main.tsx            // React 진입점
  components/
    CodeEditor.tsx    // Monaco 기반 에디터 래퍼
    MarkdownRenderer.tsx // MDX 문자열을 런타임 컴포넌트로 렌더링
  data/problems/      // 문제 정의(MDX)
  lib/
    codeExecutor.ts   // Web Worker 문자열을 생성해 코드 실행
    testRunner.ts     // codeExecutor를 활용한 실행/테스트 API
    mdxParser.ts      // front matter 파싱 + 문제 캐싱 로직
    mdxGenerator.ts   // Problem 객체를 MDX 문자열로 직렬화 및 다운로드
    types.ts          // 문제/테스트 관련 타입 정의
  index.css           // 글로벌 스타일 및 Tailwind 엔트리
```

## 실행 방법
1. Node.js 18 이상과 pnpm이 설치되어 있는지 확인합니다.
2. 의존성 설치: `pnpm install`
3. 개발 서버 실행: `pnpm dev` (기본적으로 http://localhost:5173)

추가 스크립트
- `pnpm build` : 타입 검사 후 Vite 프로덕션 빌드
- `pnpm preview` : 빌드 결과(`dist/`) 미리보기 서버 실행
- `pnpm lint` : ESLint 규칙 검증

## 문제 데이터 워크플로
- 문제 생성: `/create` 라우트에서 제목·설명·테스트 케이스·해답을 작성하면 MDX 파일이 다운로드됩니다.
- 문제 추가: 다운로드된 MDX 파일을 `src/data/problems/` 폴더에 추가하면 자동으로 문제 목록에 노출됩니다.
- MDX 형식: YAML front matter에 `id`, `title`, `difficulty`, `estimatedTime`, `constraints`, `testCases`를 정의하고 본문에는 문제 설명과 `javascript` 코드 블록 안의 solution 함수를 작성합니다.

## 핵심 모듈 요약
- `src/lib/mdxParser.ts` : MDX 원본을 파싱해 Problem 객체를 만들고, 설명/예제/제약사항을 정제하여 캐싱합니다.
- `src/lib/codeExecutor.ts` : Blob URL로 Web Worker를 생성하고, eval로 solution 함수를 정의한 뒤 실행/테스트 결과를 메시지로 전달합니다.
- `src/lib/testRunner.ts` : 싱글턴 codeExecutor를 보장하면서 코드 실행과 테스트 실행을 래핑합니다.
- `src/components/CodeEditor.tsx` : Monaco Editor 옵션을 중앙집중식으로 제어하고 톤(light/dark) 스타일을 전환합니다.
- `src/components/MarkdownRenderer.tsx` : @mdx-js/mdx를 사용해 문자열 기반 MDX를 런타임 컴포넌트로 컴파일합니다.

## 개발 가이드
- Tailwind 유틸리티는 컴포넌트 상단에서 논리 그룹별 정렬을 유지합니다.
- 문제 생성 시 최소 3개의 테스트 케이스를 JSON 배열 형태로 작성하고, 중첩 루프 등 시간 복잡도에 영향을 줄 수 있는 구현을 주의 깊게 검토합니다.
- 새 문제 추가 후에는 브라우저에서 문제 로드 → 코드 실행 → 테스트 러너 동작을 수동으로 확인해 회귀를 방지하세요.

## 향후 확장 아이디어
- 난이도, 태그별 필터와 검색 기능 추가
- 사용자 코드 제출 히스토리 저장 및 성능 비교 대시보드
- 다국어 문제/설명 지원과 복수 언어 솔루션 편집기 제공
