# Repository Guidelines

## 프로젝트 구조 및 모듈 구성
- `src/main.tsx`와 `src/App.tsx`가 진입점이며 TanStack Router가 생성하는 `app/routeTree.gen.ts`를 통해 화면을 구성합니다. 초기 렌더는 QueryClientProvider로 감싸집니다.
- `app/routes/`는 라우트별 페이지를 유지하며, 문제 목록·상세·생성 흐름이 여기서 완성됩니다. 문제 데이터는 각 라우트에서 `MDXParser`로 직접 로드합니다.
- `src/lib/` 폴더는 코드 실행기, 테스트 러너, MDX 파서 등 핵심 로직을 제공하고, `src/components/`는 `CodeEditor.tsx`처럼 라우트 간 공유되는 UI를 보관합니다.
- 문제 데이터는 `src/data/problems/*.mdx`에 위치하며, 정적 리소스는 `public/`에, 전역 스타일과 Tailwind 설정은 `src/index.css`와 `tailwind.config.js`에 있습니다.

## 환경 설정 및 의존성 관리
- Node 18 이상과 `pnpm`을 기본으로 가정합니다. 새 환경에서는 `pnpm install` 후 `pnpm dev`가 바로 동작해야 합니다.
- Vite 플러그인(React, Tailwind, TanStack Router Vite)이 빌드 파이프라인을 구성하므로 버전 변경 시 `vite.config.ts`와 `tsconfig.*` 동기 여부를 확인하세요.

## 빌드·테스트·개발 명령어
- `pnpm dev`: HMR이 활성화된 Vite 개발 서버를 구동합니다.
- `pnpm build`: `tsc -b`로 타입 검사를 선행하고 `vite build`로 번들링합니다.
- `pnpm preview`: `dist/` 결과물을 로컬에서 확인합니다.
- `pnpm lint`: ESLint 전역 규칙을 실행하며, PR 전 필수 점검으로 삼습니다.

## 코딩 스타일 및 네이밍 규칙
- TypeScript + React 함수형 컴포넌트를 기본으로 하고 2칸 스페이스와 세미콜론 생략 스타일을 유지합니다.
- 컴포넌트 파일은 `PascalCase`, 유틸·스토어는 `camelCase`, 문제 ID 및 라우트 파일은 `kebab-case`입니다.
- Tailwind 유틸리티 클래스는 컴포넌트 최상단에서 논리 그룹별로 정렬하고, 새 클래스 추가 시 `tailwind.config.js`의 `content` 경로가 커버하는지 확인합니다.

## 테스트 가이드라인
- 런타임 테스트는 `src/lib/testRunner.ts`가 Web Worker 기반 `codeExecutor`를 호출하는 구조입니다. 새 문제를 만들 때 JSON 문자열 형태(`{"input": [[1,2], 3], "expected": [0,1]}`)로 최소 3개 이상의 테스트를 작성하세요.
- 시간 복잡도 보너스 계산이 존재하므로 구현 예제에는 의도치 않은 중첩 루프가 없는지 검토합니다.
- 수동 회귀 테스트를 위해 주요 플로우(문제 로드, 코드 실행, MDX 다운로드)를 브라우저에서 재현하고, 실패 로그는 브라우저 콘솔과 워커 메시지를 함께 첨부합니다.

## 커밋 및 PR 가이드라인
- 현재 Git 기록이 없어도 `feat: add two-sum problem editor`처럼 [Conventional Commits](https://www.conventionalcommits.org/) 접두사를 사용하면 변경 히스토리 파악에 도움이 됩니다.
- Pull Request에는 TL;DR 요약, 실행한 명령어(`pnpm lint`, `pnpm build` 등), 관련 이슈/티켓, UI 변경 시 캡처 이미지를 포함하세요.
- 코드 실행기·테스트 러너·MDX 파서 수정 시 보안 고려 사항(CSP, 입력 검증)과 롤백 전략을 PR 본문에 명시하면 리뷰가 빨라집니다.

## 보안 및 구성 팁
- `src/lib/codeExecutor.ts`는 사용자 코드를 워커에서 `eval`하므로, 배포 환경에서는 CSP 헤더와 워커 격리를 점검하고, 문제 입력 단계에서 JSON 파싱 오류를 사전에 차단하세요.
- 민감 정보나 비공개 키는 번들에 포함하지 말고, 필요 시 `.env` 파일로 주입하되 빌드 결과물에 유출되지 않도록 `vite` 설정을 검토합니다.
