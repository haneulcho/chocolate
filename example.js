/**
 * testRunner 사용 예제 (ES6)
 * 
 * 이 파일은 testRunner.js의 다양한 사용법을 보여줍니다.
 */

import testRunner from './testRunner.js';

// 예제 함수들 (Arrow Functions)
const add = (a, b) => a + b;

const multiply = (a, b) => a * b;

const findMax = (arr) => Math.max(...arr);

const factorial = (n) => {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
};

const fibonacci = (n) => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
};

// 커스텀 비교 함수 예제 (배열 순서 무관하게 비교)
const arrayEqualIgnoreOrder = (arr1, arr2) => {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return JSON.stringify(sorted1) === JSON.stringify(sorted2);
};

// 근사값 비교 함수 (부동소수점 오차 고려)
const approximatelyEqual = (a, b, epsilon = 0.001) => {
    return Math.abs(a - b) < epsilon;
};

// 테스트 그룹 정의
const exampleTests = [
    {
        name: 'Basic Math',
        func: add,
        testCases: [
            { input: [2, 3], expected: 5 },
            { input: [0, 0], expected: 0 },
            { input: [-1, 1], expected: 0 },
            { input: [10, -5], expected: 5 }
        ]
    },
    {
        name: 'Multiplication',
        func: multiply,
        testCases: [
            { input: [3, 4], expected: 12 },
            { input: [0, 100], expected: 0 },
            { input: [-2, 5], expected: -10 }
        ]
    },
    {
        name: 'Find Maximum',
        func: findMax,
        testCases: [
            { input: [[1, 5, 3, 9, 2]], expected: 9 },
            { input: [[-1, -5, -3]], expected: -1 },
            { input: [[42]], expected: 42 }
        ]
    },
    {
        name: 'Factorial',
        func: factorial,
        testCases: [
            { input: [0], expected: 1 },
            { input: [1], expected: 1 },
            { input: [5], expected: 120 },
            { input: [4], expected: 24 }
        ]
    },
    {
        name: 'Fibonacci',
        func: fibonacci,
        testCases: [
            { input: [0], expected: 0 },
            { input: [1], expected: 1 },
            { input: [5], expected: 5 },
            { input: [8], expected: 21 }
        ]
    }
];

// 개별 테스트 실행 예제
const runIndividualTests = () => {
    console.log("=== 개별 테스트 실행 예제 ===\n");
    
    // 단일 테스트 실행
    testRunner.runSingleTest(
        'Add Test',
        add,
        [5, 3],
        8
    );
    
    // 커스텀 비교 함수를 사용한 테스트
    testRunner.runSingleTest(
        'Array Order Test',
        (arr) => arr.sort(),
        [[3, 1, 2]],
        [1, 2, 3],
        arrayEqualIgnoreOrder
    );
    
    // 근사값 비교 테스트
    testRunner.runSingleTest(
        'Float Comparison Test',
        (a, b) => a / b,
        [1, 3],
        0.333333,
        approximatelyEqual
    );
};

// ES6 클래스 예제
class Calculator {
    constructor() {
        this.history = [];
    }
    
    add(a, b) {
        const result = a + b;
        this.history.push(`add(${a}, ${b}) = ${result}`);
        return result;
    }
    
    multiply(a, b) {
        const result = a * b;
        this.history.push(`multiply(${a}, ${b}) = ${result}`);
        return result;
    }
    
    getHistory() {
        return this.history;
    }
}

const runClassTests = () => {
    console.log("=== ES6 클래스 테스트 ===\n");
    
    const calc = new Calculator();
    
    testRunner.runSingleTest(
        'Calculator Add',
        (a, b) => calc.add(a, b),
        [5, 3],
        8
    );
    
    testRunner.runSingleTest(
        'Calculator Multiply',
        (a, b) => calc.multiply(a, b),
        [4, 6],
        24
    );
    
    testRunner.runSingleTest(
        'Calculator History',
        () => calc.getHistory(),
        [],
        ['add(5, 3) = 8', 'multiply(4, 6) = 24']
    );
};

// 메인 실행
if (import.meta.url === `file://${process.argv[1]}`) {
    console.log("🚀 testRunner 사용 예제 (ES6)\n");
    
    // 그룹 테스트 실행
    testRunner.runTests(exampleTests);
    
    console.log("\n" + "=".repeat(50) + "\n");
    
    // 개별 테스트 실행
    runIndividualTests();
    
    console.log("\n" + "=".repeat(50) + "\n");
    
    // 클래스 테스트 실행
    runClassTests();
    
    console.log("\n💡 ES6 사용법:");
    console.log("1. import/export 문법 사용");
    console.log("2. Arrow Functions 활용");
    console.log("3. Destructuring, Spread Operator 등 ES6 기능 활용");
    console.log("4. 클래스 기반 테스트도 가능");
}