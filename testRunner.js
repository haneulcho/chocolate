/**
 * 재사용 가능한 테스트 러너 (ES6)
 * 
 * 사용법:
 * import testRunner from './testRunner.js';
 * 
 * testRunner.runTest({
 *     name: 'Two Sum',
 *     func: twoSum,
 *     testCases: [
 *         { input: [[2,7,11,15], 9], expected: [0,1] },
 *         { input: [[3,2,4], 6], expected: [1,2] }
 *     ]
 * });
 */

class TestRunner {
    constructor() {
        this.totalTests = 0;
        this.passedTests = 0;
        this.failedTests = 0;
    }

    /**
     * 단일 테스트 실행
     * @param {string} testName - 테스트 이름
     * @param {Function} func - 테스트할 함수
     * @param {Array} input - 입력값 배열
     * @param {*} expected - 예상값
     * @param {Function} [comparator] - 비교 함수 (선택사항)
     */
    runSingleTest(testName, func, input, expected, comparator = null) {
        this.totalTests++;
        
        try {
            const result = func(...input);
            const isEqual = comparator ? comparator(result, expected) : this.deepEqual(result, expected);
            
            if (isEqual) {
                this.passedTests++;
                console.log(`✅ ${testName}: PASS`);
                console.log(`   입력: ${this.formatInput(input)}`);
                console.log(`   출력: ${this.formatOutput(result)}`);
                console.log(`   예상: ${this.formatOutput(expected)}\n`);
            } else {
                this.failedTests++;
                console.log(`❌ ${testName}: FAIL`);
                console.log(`   입력: ${this.formatInput(input)}`);
                console.log(`   출력: ${this.formatOutput(result)}`);
                console.log(`   예상: ${this.formatOutput(expected)}\n`);
            }
        } catch (error) {
            this.failedTests++;
            console.log(`💥 ${testName}: ERROR`);
            console.log(`   입력: ${this.formatInput(input)}`);
            console.log(`   에러: ${error.message}\n`);
        }
    }

    /**
     * 테스트 그룹 실행
     * @param {Object} testGroup - 테스트 그룹 정보
     * @param {string} testGroup.name - 테스트 그룹 이름
     * @param {Function} testGroup.func - 테스트할 함수
     * @param {Array} testGroup.testCases - 테스트 케이스 배열
     * @param {Function} [testGroup.comparator] - 비교 함수 (선택사항)
     */
    runTestGroup(testGroup) {
        const { name, func, testCases, comparator } = testGroup;
        
        console.log(`=== ${name} ===`);
        
        testCases.forEach((testCase, index) => {
            const testName = `${name} - 케이스 ${index + 1}`;
            this.runSingleTest(testName, func, testCase.input, testCase.expected, comparator);
        });
    }

    /**
     * 여러 테스트 그룹 실행
     * @param {Array} testGroups - 테스트 그룹 배열
     */
    runTests(testGroups) {
        console.log("🧪 테스트 시작\n");
        
        testGroups.forEach(testGroup => {
            this.runTestGroup(testGroup);
        });
        
        this.printSummary();
    }

    /**
     * 테스트 결과 요약 출력
     */
    printSummary() {
        console.log("📊 테스트 결과 요약");
        console.log(`총 테스트: ${this.totalTests}`);
        console.log(`통과: ${this.passedTests}`);
        console.log(`실패: ${this.failedTests}`);
        
        if (this.failedTests === 0) {
            console.log("🎉 모든 테스트가 통과했습니다!");
        } else {
            console.log("⚠️  일부 테스트가 실패했습니다.");
        }
    }

    /**
     * 깊은 비교 함수
     * @param {*} a - 비교할 값 1
     * @param {*} b - 비교할 값 2
     * @returns {boolean} - 같으면 true, 다르면 false
     */
    deepEqual(a, b) {
        if (a === b) return true;
        if (a == null || b == null) return false;
        if (typeof a !== typeof b) return false;
        
        if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length !== b.length) return false;
            for (let i = 0; i < a.length; i++) {
                if (!this.deepEqual(a[i], b[i])) return false;
            }
            return true;
        }
        
        if (typeof a === 'object') {
            const keysA = Object.keys(a);
            const keysB = Object.keys(b);
            if (keysA.length !== keysB.length) return false;
            for (let key of keysA) {
                if (!keysB.includes(key)) return false;
                if (!this.deepEqual(a[key], b[key])) return false;
            }
            return true;
        }
        
        return false;
    }

    /**
     * 입력값 포맷팅
     * @param {Array} input - 입력값 배열
     * @returns {string} - 포맷된 문자열
     */
    formatInput(input) {
        return input.map(item => {
            if (Array.isArray(item)) {
                return `[${item.join(', ')}]`;
            }
            return item;
        }).join(', ');
    }

    /**
     * 출력값 포맷팅
     * @param {*} output - 출력값
     * @returns {string} - 포맷된 문자열
     */
    formatOutput(output) {
        if (Array.isArray(output)) {
            return `[${output.join(', ')}]`;
        }
        return String(output);
    }

    /**
     * 테스트 카운터 리셋
     */
    reset() {
        this.totalTests = 0;
        this.passedTests = 0;
        this.failedTests = 0;
    }
}

// 싱글톤 인스턴스 생성 및 export
const testRunner = new TestRunner();
export default testRunner;