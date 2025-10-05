/**
 * 코딩 테스트 연습용 solution.js (ES6)
 * 
 * 사용법:
 * 1. 문제를 해결하는 함수를 작성하세요
 * 2. 터미널에서 `node solution.js` 실행
 * 3. 결과를 확인하세요
 */

import testRunner from './testRunner.js';

// 예제 문제: 두 수의 합
const twoSum = (nums, target) => {
    const map = new Map();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
};

// 예제 문제: 팰린드롬 확인
const isPalindrome = (x) => {
    if (x < 0) return false;
    
    const str = x.toString();
    let left = 0;
    let right = str.length - 1;
    
    while (left < right) {
        if (str[left] !== str[right]) {
            return false;
        }
        left++;
        right--;
    }
    
    return true;
};

// 예제 문제: 배열에서 최대값 찾기
const findMax = (arr) => {
    return Math.max(...arr);
};

// 예제 문제: 문자열 뒤집기
const reverseString = (str) => {
    return str.split('').reverse().join('');
};

// 테스트 케이스 정의
const testGroups = [
    {
        name: 'Two Sum',
        func: twoSum,
        testCases: [
            { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
            { input: [[3, 2, 4], 6], expected: [1, 2] },
            { input: [[3, 3], 6], expected: [0, 1] },
            { input: [[1, 2, 3, 4, 5], 8], expected: [2, 4] }
        ]
    },
    {
        name: 'Palindrome Number',
        func: isPalindrome,
        testCases: [
            { input: [121], expected: true },
            { input: [-121], expected: false },
            { input: [10], expected: false },
            { input: [12321], expected: true },
            { input: [0], expected: true },
            { input: [12345], expected: false }
        ]
    },
    {
        name: 'Find Maximum',
        func: findMax,
        testCases: [
            { input: [[1, 5, 3, 9, 2]], expected: 9 },
            { input: [[-1, -5, -3]], expected: -1 },
            { input: [[42]], expected: 42 },
            { input: [[0, 0, 0]], expected: 0 }
        ]
    },
    {
        name: 'Reverse String',
        func: reverseString,
        testCases: [
            { input: ['hello'], expected: 'olleh' },
            { input: ['world'], expected: 'dlrow' },
            { input: ['a'], expected: 'a' },
            { input: ['abc'], expected: 'cba' }
        ]
    }
];

// 메인 실행
if (import.meta.url === `file://${process.argv[1]}`) {
    testRunner.runTests(testGroups);
}

// 모듈로 사용할 때를 위한 export
export {
    twoSum,
    isPalindrome,
    findMax,
    reverseString
};