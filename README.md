# JavaScript 코딩 테스트 연습 (ES6)

이 프로젝트는 ES6 문법을 사용하여 JavaScript 코딩 테스트를 연습하기 위한 환경입니다. 재사용 가능한 테스트 러너를 포함하고 있습니다.

## 🚀 시작하기

### 1. 프로젝트 실행
```bash
node solution.js
```

### 2. 테스트 러너 예제 보기
```bash
node example.js
```

## 📁 프로젝트 구조
```
coding-test/
├── package.json      # 프로젝트 설정 (ES6 모듈)
├── solution.js       # 문제 해결 코드 (ES6)
├── testRunner.js     # 재사용 가능한 테스트 러너 (ES6)
├── example.js        # testRunner 사용 예제 (ES6)
└── README.md         # 이 파일
```

## 🧪 테스트 러너 사용법 (ES6)

### 기본 사용법
```javascript
import testRunner from './testRunner.js';

// 테스트 그룹 정의
const testGroups = [
    {
        name: 'My Problem',
        func: mySolution,
        testCases: [
            { input: [1, 2, 3], expected: 6 },
            { input: [4, 5, 6], expected: 15 }
        ]
    }
];

// 테스트 실행
testRunner.runTests(testGroups);
```

### 개별 테스트 실행
```javascript
// 단일 테스트
testRunner.runSingleTest(
    'Test Name',
    myFunction,
    [input1, input2],
    expectedResult
);
```

### 커스텀 비교 함수
```javascript
// 배열 순서 무관하게 비교
const arrayEqualIgnoreOrder = (arr1, arr2) => {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return JSON.stringify(sorted1) === JSON.stringify(sorted2);
};

testRunner.runSingleTest(
    'Array Test',
    myFunction,
    [input],
    expected,
    arrayEqualIgnoreOrder
);
```

## 💡 새로운 문제 풀기

1. `solution.js`에 새로운 함수 작성 (Arrow Function 권장)
2. `testGroups` 배열에 테스트 케이스 추가
3. `node solution.js` 실행

### 예시
```javascript
// solution.js에 추가
const myNewSolution = (input) => {
    // 해결 코드
    return result;
};

// testGroups에 추가
{
    name: 'My New Problem',
    func: myNewSolution,
    testCases: [
        { input: [testInput1], expected: expectedResult1 },
        { input: [testInput2], expected: expectedResult2 }
    ]
}
```

## ✨ ES6 주요 특징

### 1. 모듈 시스템
```javascript
// import/export 문법
import testRunner from './testRunner.js';
export { myFunction };
```

### 2. Arrow Functions
```javascript
const add = (a, b) => a + b;
const multiply = (a, b) => a * b;
```

### 3. Destructuring
```javascript
const { name, func, testCases } = testGroup;
const [first, second, ...rest] = array;
```

### 4. Spread Operator
```javascript
const max = Math.max(...array);
const newArray = [...oldArray, newItem];
```

### 5. Template Literals
```javascript
console.log(`입력: ${input}, 출력: ${result}`);
```

### 6. 클래스
```javascript
class Calculator {
    constructor() {
        this.history = [];
    }
    
    add(a, b) {
        return a + b;
    }
}
```

Happy Coding with ES6! 🎉