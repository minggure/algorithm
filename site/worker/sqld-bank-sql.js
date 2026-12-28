// SQLD(SQL 개발자) 2과목 대비 문제. 기출 유형을 참고해 새로 작성한 문제예요. (오라클 기준)
// 실행형 문제의 answers[0]은 SQLite에서 실제로 실행해서 확인했어요.
// 오라클 전용 문법(NVL, DECODE, ROWNUM, CONNECT BY, (+), MINUS, PIVOT, MERGE 등)을 쓰는 문제는
// 같은 뜻의 SQLite 쿼리를 check에 넣어 두었어요. check가 없는 문제는 query를 그대로 실행하면 돼요.
// 빈칸 키워드 문제는 setup/query가 null이에요.

const RESULT = '다음 SQL을 실행했을 때의 결과를 쓰시오.';
const SCRIPT = '다음 SQL을 순서대로 실행했을 때 마지막 SELECT의 결과를 쓰시오.';
const SCRIPT_ERR = `${SCRIPT} (오류가 발생한 문장은 반영되지 않고, 다음 문장은 계속 실행된다)`;
const ROW_COUNT = '다음 SQL을 실행했을 때 결과 행의 수를 쓰시오.';
const KEYWORD = '다음 SQL의 빈칸 (가)에 들어갈 키워드를 쓰시오.';
const FUNC = '다음 SQL의 빈칸 (가)에 들어갈 알맞은 함수명을 쓰시오.';

const EMP_T = String.raw`[EMP]
EMPNO | ENAME  | JOB  | MGR  | SAL  | COMM | DEPTNO
------+--------+------+------+------+------+-------
 101  | 김민준 | 부장 | NULL | 500  | NULL | 10
 102  | 이서연 | 과장 | 101  | 400  | 50   | 10
 103  | 박도윤 | 대리 | 102  | 300  | NULL | 10
 104  | 최하은 | 과장 | 101  | 400  | 0    | 20
 105  | 정시우 | 대리 | 104  | 250  | 100  | 20
 106  | 강지아 | 사원 | 104  | 150  | NULL | 20
 107  | 윤서준 | 사원 | 103  | 100  | NULL | 30
 108  | 장유나 | 사원 | NULL | NULL | NULL | NULL`;

const DEPT_T = String.raw`[DEPT]
DEPTNO | DNAME | LOC
-------+-------+------
 10    | 기획  | 서울
 20    | 영업  | 부산
 30    | 개발  | 대전
 40    | 인사  | 광주`;

const GRADE_T = String.raw`[SALGRADE]
GRADE | LOSAL | HISAL
------+-------+------
 1    | 0     | 149
 2    | 150   | 299
 3    | 300   | 449
 4    | 450   | 599`;

const SALES_T = String.raw`[SALES]
REGION | QTR | AMT
-------+-----+-----
 서울  | 1   | 100
 서울  | 2   | 200
 서울  | 3   | 200
 부산  | 1   | 150
 부산  | 2   | 50
 대전  | 1   | 300`;

const AB_T = String.raw`[A]      [B]
 X        X
----     ----
 1        2
 2        3
 2        3
 3        4
 NULL     NULL`;

const MERGE_T = String.raw`[TGT]          [SRC]
ID | VAL       ID | VAL
---+-----      ---+-----
 1 | 10         2 | 200
 2 | 20         4 | 400
 3 | 30`;

const EMP_DEPT_T = `${EMP_T}\n\n${DEPT_T}`;

// 모든 실행형 문제가 같은 데이터로 시작해요. (DUAL은 오라클의 1행짜리 더미 테이블을 흉내 낸 것)
const SETUP = `CREATE TABLE EMP (EMPNO INTEGER, ENAME TEXT, JOB TEXT, MGR INTEGER, SAL INTEGER, COMM INTEGER, DEPTNO INTEGER);
INSERT INTO EMP VALUES (101,'김민준','부장',NULL,500,NULL,10),(102,'이서연','과장',101,400,50,10),(103,'박도윤','대리',102,300,NULL,10),(104,'최하은','과장',101,400,0,20),(105,'정시우','대리',104,250,100,20),(106,'강지아','사원',104,150,NULL,20),(107,'윤서준','사원',103,100,NULL,30),(108,'장유나','사원',NULL,NULL,NULL,NULL);
CREATE TABLE DEPT (DEPTNO INTEGER, DNAME TEXT, LOC TEXT);
INSERT INTO DEPT VALUES (10,'기획','서울'),(20,'영업','부산'),(30,'개발','대전'),(40,'인사','광주');
CREATE TABLE SALGRADE (GRADE INTEGER, LOSAL INTEGER, HISAL INTEGER);
INSERT INTO SALGRADE VALUES (1,0,149),(2,150,299),(3,300,449),(4,450,599);
CREATE TABLE SALES (REGION TEXT, QTR INTEGER, AMT INTEGER);
INSERT INTO SALES VALUES ('서울',1,100),('서울',2,200),('서울',3,200),('부산',1,150),('부산',2,50),('대전',1,300);
CREATE TABLE A (X INTEGER);
INSERT INTO A VALUES (1),(2),(2),(3),(NULL);
CREATE TABLE B (X INTEGER);
INSERT INTO B VALUES (2),(3),(3),(4),(NULL);
CREATE TABLE TGT (ID INTEGER PRIMARY KEY, VAL INTEGER);
INSERT INTO TGT VALUES (1,10),(2,20),(3,30);
CREATE TABLE SRC (ID INTEGER PRIMARY KEY, VAL INTEGER);
INSERT INTO SRC VALUES (2,200),(4,400);
CREATE TABLE DUAL (DUMMY TEXT);
INSERT INTO DUAL VALUES ('X');`;

// 답 모양에 맞춰 쓰는 방법을 문제에 덧붙여요.
const hint = answer => {
  if (answer.includes(', ')) return ' (행이 여러 개면 위에서부터 쉼표로, 한 행의 값은 공백으로 구분하고 NULL은 NULL로 쓰시오)';
  if (answer.includes(' ')) return ' (값이 여러 개면 공백으로 구분하고 NULL은 NULL로 쓰시오)';
  return '';
};

// 실행형 SQL 문제: 화면에 보이는 SQL과 실제 실행하는 query를 같은 문자열로 맞춰요.
const run = ({ tables, query, base, answers, ...rest }) => {
  const statements = query.split(/;\s*(?:\n|$)/).filter(s => s.trim()).length;
  const head = base ?? (statements > 1 ? SCRIPT : RESULT);
  return {
    ...rest,
    prompt: head === ROW_COUNT ? head : head + hint(answers[0]),
    code: tables ? `${tables}\n\n${query}` : query,
    answers, setup: SETUP, query,
  };
};
const blank = ({ code, prompt = KEYWORD, ...rest }) => ({ ...rest, prompt, code, setup: null, query: null });

const basic = [
  run({
    id: 'qs-and-or-precedence', topic: 'SQL 기본 · 연산자 우선순위', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE DEPTNO = 10 OR DEPTNO = 20 AND SAL >= 400;`,
    answers: ['4'],
    explain: 'AND가 OR보다 먼저 계산돼서 DEPTNO = 10 OR (DEPTNO = 20 AND SAL >= 400)이 돼요. 10번 부서 3명 + 최하은 1명 = 4명이에요.',
  }),
  run({
    id: 'qs-null-arith', topic: 'SQL 기본 · NULL 연산', tables: EMP_T,
    query: `SELECT SAL + COMM\nFROM EMP\nWHERE DEPTNO = 10\nORDER BY EMPNO;`,
    answers: ['NULL, 450, NULL'],
    explain: 'NULL이 섞인 사칙연산 결과는 항상 NULL이에요. COMM이 있는 이서연만 400 + 50 = 450이에요.',
  }),
  run({
    id: 'qs-in-null-list', topic: 'SQL 기본 · IN과 NULL', tables: EMP_T,
    query: `SELECT (SELECT COUNT(*) FROM EMP WHERE DEPTNO IN (30, NULL)),\n       (SELECT COUNT(*) FROM EMP WHERE DEPTNO NOT IN (30, NULL))\nFROM DUAL;`,
    answers: ['1 0'],
    explain: 'IN은 OR로 풀려서 DEPTNO = 30인 1명이 나와요. NOT IN은 AND로 풀리는데 DEPTNO <> NULL이 항상 UNKNOWN이라 0건이에요.',
  }),
  run({
    id: 'qs-order-desc-null', topic: 'SQL 기본 · ORDER BY와 NULL', tables: EMP_T,
    query: `SELECT ENAME\nFROM EMP\nWHERE DEPTNO = 20\nORDER BY COMM DESC;`,
    answers: ['강지아, 정시우, 최하은'],
    explain: '오라클은 NULL을 가장 큰 값으로 취급해서 내림차순이면 NULL(강지아)이 맨 앞이에요. 그다음 100(정시우), 0(최하은) 순이에요.',
    check: `SELECT ENAME FROM EMP WHERE DEPTNO = 20 ORDER BY COMM DESC NULLS FIRST;`,
  }),
  run({
    id: 'qs-empty-string-null', topic: 'SQL 기본 · 빈 문자열과 NULL', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE ENAME <> '';`,
    answers: ['0'],
    explain: "오라클은 빈 문자열('')을 NULL로 취급해요. ENAME <> NULL은 모두 UNKNOWN이라 0건이에요.",
    check: `SELECT COUNT(*) FROM EMP WHERE ENAME <> NULL;`,
  }),
  run({
    id: 'qs-union-vs-all', topic: 'SQL 기본 · UNION / UNION ALL', tables: AB_T,
    query: `SELECT (SELECT COUNT(*) FROM (SELECT X FROM A UNION SELECT X FROM B)),\n       (SELECT COUNT(*) FROM (SELECT X FROM A UNION ALL SELECT X FROM B))\nFROM DUAL;`,
    answers: ['5 10'],
    explain: 'UNION은 중복을 제거해서 {1, 2, 3, 4, NULL} 5건이에요. 집합 연산에서는 NULL끼리 같은 값으로 봐요. UNION ALL은 그대로 합쳐 10건이에요.',
  }),
  run({
    id: 'qs-intersect-null', topic: 'SQL 기본 · INTERSECT', tables: AB_T,
    query: `SELECT COUNT(*)\nFROM (SELECT X FROM A\n      INTERSECT\n      SELECT X FROM B);`,
    answers: ['3'],
    explain: '양쪽에 모두 있는 값을 중복 없이 남겨요. 집합 연산자는 NULL도 같은 값으로 보기 때문에 {2, 3, NULL} 3건이에요.',
  }),
  run({
    id: 'qs-minus', topic: 'SQL 기본 · MINUS', tables: AB_T,
    query: `SELECT X FROM A\nMINUS\nSELECT X FROM B;`,
    answers: ['1'],
    explain: 'MINUS는 A에만 있는 값을 중복 없이 남겨요. 2, 3, NULL은 B에도 있어서 1만 남아요.',
    check: `SELECT X FROM A EXCEPT SELECT X FROM B;`,
  }),
  run({
    id: 'qs-union-order-null', topic: 'SQL 기본 · 집합 연산과 ORDER BY', tables: AB_T,
    query: `SELECT X AS N FROM A\nUNION\nSELECT X FROM B\nORDER BY N;`,
    answers: ['1, 2, 3, 4, NULL'],
    explain: '컬럼명은 첫 번째 SELECT의 별칭(N)을 따르고 ORDER BY는 맨 끝에 한 번만 써요. 오라클 오름차순에서 NULL은 맨 뒤예요.',
    check: `SELECT X AS N FROM A UNION SELECT X FROM B ORDER BY N NULLS LAST;`,
  }),
];

const func = [
  run({
    id: 'qs-substr-negative', topic: 'SQL 함수 · SUBSTR',
    query: `SELECT SUBSTR('SQLDEVELOPER', 4, 3) || SUBSTR('SQLDEVELOPER', -5, 3)\nFROM DUAL;`,
    answers: ['DEVLOP'],
    explain: "SUBSTR(문자열, 4, 3)은 4번째부터 3글자인 DEV예요. 시작 위치가 음수면 뒤에서부터 세서 -5는 8번째 글자 L이고, 거기서 3글자인 LOP이에요.",
  }),
  run({
    id: 'qs-instr-occurrence', topic: 'SQL 함수 · INSTR',
    query: `SELECT INSTR('ABCABCABC', 'BC', 3, 2),\n       INSTR('ABCABCABC', 'C', -2)\nFROM DUAL;`,
    answers: ['8 6'],
    explain: "INSTR(문자열, 찾을 값, 시작 위치, n번째)예요. 3번째 글자부터 찾으면 BC는 5, 8에 있어서 두 번째는 8이에요. 시작 위치가 -2면 뒤에서 두 번째(8번째) 글자부터 앞쪽으로 찾아서 C는 6이에요.",
    check: `SELECT 5 + instr(substr('ABCABCABC', 6), 'BC'), length(rtrim(substr('ABCABCABC', 1, 8), 'AB'));`,
  }),
  run({
    id: 'qs-lpad-rpad', topic: 'SQL 함수 · LPAD / RPAD',
    query: `SELECT LPAD('SQL', 6, '*') || RPAD('D', 3, '#'),\n       LPAD('DATABASE', 4)\nFROM DUAL;`,
    answers: ['***SQLD## DATA'],
    explain: 'LPAD는 전체 길이가 될 때까지 왼쪽을, RPAD는 오른쪽을 채워요. 원래 문자열이 지정 길이보다 길면 잘려서 LPAD(\'DATABASE\', 4)는 DATA예요.',
    check: `SELECT substr('******' || 'SQL', -6) || substr('D' || '###', 1, 3), substr('DATABASE', 1, 4);`,
  }),
  run({
    id: 'qs-round-trunc', topic: 'SQL 함수 · ROUND / TRUNC',
    query: `SELECT ROUND(1256.78, 1), TRUNC(1256.78, -2), ROUND(1256.78, -2)\nFROM DUAL;`,
    answers: ['1256.8 1200 1300'],
    explain: '두 번째 인수는 남길 소수 자릿수이고, 음수면 정수 부분 자리(-2는 백의 자리)까지 처리해요. TRUNC는 버리고 ROUND는 반올림해서 1200과 1300이 돼요.',
    check: `SELECT round(1256.78, 1), CAST(1256.78 / 100 AS INTEGER) * 100, CAST(round(1256.78 / 100) AS INTEGER) * 100;`,
  }),
  run({
    id: 'qs-mod-ceil-floor', topic: 'SQL 함수 · MOD / CEIL / FLOOR',
    query: `SELECT MOD(-7, 3), CEIL(2.1), FLOOR(-2.1)\nFROM DUAL;`,
    answers: ['-1 3 -3'],
    explain: 'MOD 결과의 부호는 나누어지는 수(-7)를 따라서 -1이에요. CEIL은 크거나 같은 최소 정수, FLOOR는 작거나 같은 최대 정수라 -2.1은 -3이에요.',
    check: `SELECT -7 % 3, ceil(2.1), floor(-2.1);`,
  }),
  run({
    id: 'qs-concat-null', topic: 'SQL 함수 · 문자열 연결과 NULL',
    query: `SELECT 'SQL' || NULL || 'D'\nFROM DUAL;`,
    answers: ['SQLD'],
    explain: '오라클의 || 연산(CONCAT)은 NULL을 빈 문자열처럼 처리해서 결과가 NULL이 되지 않아요. 산술 연산과 다른 점이에요.',
    check: `SELECT 'SQL' || ifnull(NULL, '') || 'D';`,
  }),
  run({
    id: 'qs-add-months', topic: 'SQL 함수 · 날짜 함수',
    query: `SELECT TO_CHAR(ADD_MONTHS(TO_DATE('20240131', 'YYYYMMDD'), 1), 'YYYYMMDD')\nFROM DUAL;`,
    answers: ['20240229'],
    explain: 'ADD_MONTHS는 기준일이 그 달의 말일이거나 결과 달에 같은 날짜가 없으면 결과 달의 말일을 돌려줘요. 2024년 2월은 29일까지예요.',
    check: `SELECT strftime('%Y%m%d', '2024-01-31', 'start of month', '+2 months', '-1 day');`,
  }),
  run({
    id: 'qs-nvl2', topic: 'SQL 함수 · NVL2', tables: EMP_T,
    query: `SELECT ENAME, NVL2(COMM, SAL + COMM, SAL)\nFROM EMP\nWHERE DEPTNO = 20\nORDER BY EMPNO;`,
    answers: ['최하은 400, 정시우 350, 강지아 150'],
    explain: 'NVL2(값, A, B)는 값이 NULL이 아니면 A, NULL이면 B예요. COMM이 0인 최하은도 NULL이 아니라서 400 + 0 = 400이에요.',
    check: `SELECT ENAME, CASE WHEN COMM IS NOT NULL THEN SAL + COMM ELSE SAL END FROM EMP WHERE DEPTNO = 20 ORDER BY EMPNO;`,
  }),
  run({
    id: 'qs-nullif-coalesce', topic: 'SQL 함수 · NULLIF / COALESCE', tables: EMP_T,
    query: `SELECT NULLIF(SAL, 400), COALESCE(COMM, MGR, 0)\nFROM EMP\nWHERE EMPNO IN (101, 102, 103)\nORDER BY EMPNO;`,
    answers: ['500 0, NULL 50, 300 102'],
    explain: 'NULLIF(A, B)는 A와 B가 같으면 NULL, 다르면 A예요. COALESCE는 NULL이 아닌 첫 번째 값을 돌려줘서 김민준은 COMM, MGR 모두 NULL이라 0이에요.',
  }),
  run({
    id: 'qs-decode-null', topic: 'SQL 함수 · DECODE와 NULL', tables: EMP_T,
    query: `SELECT DECODE(DEPTNO, 10, 'A', NULL, 'N', 'Z')\nFROM EMP\nWHERE EMPNO IN (103, 107, 108)\nORDER BY EMPNO;`,
    answers: ['A, Z, N'],
    explain: 'DECODE는 특이하게 NULL과 NULL을 같다고 비교해요. 그래서 DEPTNO가 NULL인 장유나는 N이에요.',
    check: `SELECT CASE WHEN DEPTNO = 10 THEN 'A' WHEN DEPTNO IS NULL THEN 'N' ELSE 'Z' END FROM EMP WHERE EMPNO IN (103, 107, 108) ORDER BY EMPNO;`,
  }),
  run({
    id: 'qs-case-null', topic: 'SQL 함수 · CASE와 NULL', tables: EMP_T,
    query: `SELECT CASE DEPTNO WHEN 10 THEN 'A'\n                   WHEN NULL THEN 'N'\n                   ELSE 'Z' END\nFROM EMP\nWHERE EMPNO IN (103, 107, 108)\nORDER BY EMPNO;`,
    answers: ['A, Z, Z'],
    explain: "단순 CASE는 DEPTNO = NULL처럼 = 로 비교해서 NULL은 절대 일치하지 않아요. 그래서 장유나도 ELSE인 Z예요. NULL을 잡으려면 CASE WHEN DEPTNO IS NULL을 써야 해요.",
  }),
  run({
    id: 'qs-case-first-match', topic: 'SQL 함수 · CASE 평가 순서', tables: EMP_T,
    query: `SELECT ENAME,\n       CASE WHEN SAL >= 300 THEN 'H'\n            WHEN SAL >= 400 THEN 'S'\n            ELSE 'L' END\nFROM EMP\nWHERE EMPNO IN (101, 105, 108)\nORDER BY EMPNO;`,
    answers: ['김민준 H, 정시우 L, 장유나 L'],
    explain: 'CASE는 위에서부터 처음 참이 되는 WHEN에서 멈춰서 500도 H예요. SAL이 NULL이면 모든 비교가 UNKNOWN이라 ELSE로 가요.',
  }),
];

const group = [
  run({
    id: 'qs-count-comm', topic: '그룹 함수 · 집계와 NULL', tables: EMP_T,
    query: `SELECT COUNT(*), COUNT(COMM), SUM(COMM), AVG(COMM)\nFROM EMP;`,
    answers: ['8 3 150 50'],
    explain: 'COUNT(*)는 모든 행을, COUNT(컬럼)은 NULL이 아닌 값만 세요. AVG도 NULL을 빼고 150 / 3 = 50이에요. 0은 NULL이 아니라서 포함돼요.',
  }),
  run({
    id: 'qs-avg-nvl', topic: '그룹 함수 · AVG와 NVL', tables: EMP_T,
    query: `SELECT AVG(SAL), AVG(NVL(SAL, 0))\nFROM EMP;`,
    answers: ['300 262.5'],
    explain: 'AVG(SAL)은 NULL을 빼고 2100 / 7 = 300이에요. NVL로 NULL을 0으로 바꾸면 8명으로 나눠서 2100 / 8 = 262.5예요.',
    check: `SELECT AVG(SAL), AVG(ifnull(SAL, 0)) FROM EMP;`,
  }),
  run({
    id: 'qs-sum-null-rows', topic: '그룹 함수 · SUM과 NULL', tables: EMP_T,
    query: `SELECT SUM(SAL + COMM), SUM(SAL) + SUM(COMM)\nFROM EMP;`,
    answers: ['1200 2250'],
    explain: 'SAL + COMM은 COMM이 NULL인 행에서 NULL이 돼서 450 + 400 + 350 = 1200만 더해져요. 각각 먼저 합치면 2100 + 150 = 2250이에요.',
  }),
  run({
    id: 'qs-group-null-order', topic: '그룹 함수 · GROUP BY와 NULL', tables: EMP_T,
    query: `SELECT DEPTNO, COUNT(*)\nFROM EMP\nGROUP BY DEPTNO\nORDER BY DEPTNO;`,
    answers: ['10 3, 20 3, 30 1, NULL 1'],
    explain: 'GROUP BY는 NULL도 하나의 그룹으로 묶어요. 오라클 오름차순 정렬에서 NULL은 가장 큰 값이라 맨 뒤예요.',
    check: `SELECT DEPTNO, COUNT(*) FROM EMP GROUP BY DEPTNO ORDER BY DEPTNO NULLS LAST;`,
  }),
  run({
    id: 'qs-where-having-rows', topic: '그룹 함수 · WHERE와 HAVING', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT JOB, COUNT(*)\nFROM EMP\nWHERE SAL >= 200\nGROUP BY JOB\nHAVING COUNT(*) >= 2;`,
    answers: ['2'],
    explain: 'WHERE가 먼저 행을 거르고(5명), 그룹을 만든 뒤 HAVING이 그룹을 걸러요. 부장 1, 과장 2, 대리 2라서 과장·대리 2행이에요.',
  }),
  run({
    id: 'qs-empty-group-by', topic: '그룹 함수 · 집계 결과 행 수', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE DEPTNO = 40\nGROUP BY DEPTNO;`,
    answers: ['0'],
    explain: 'GROUP BY가 없으면 집계 함수는 대상이 없어도 1행(COUNT 0)을 돌려주지만, GROUP BY가 있으면 만들어질 그룹이 없어서 0행이에요.',
  }),
  run({
    id: 'qs-rollup-rows', topic: '그룹 함수 · ROLLUP', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT DEPTNO, JOB, SUM(SAL)\nFROM EMP\nWHERE DEPTNO IN (10, 20)\nGROUP BY ROLLUP(DEPTNO, JOB);`,
    answers: ['9'],
    explain: 'ROLLUP(A, B)는 (A, B), (A), () 세 단계로 묶어요. (부서, 직무) 6행 + 부서별 소계 2행 + 전체 합계 1행 = 9행이에요.',
    check: `SELECT DEPTNO, JOB, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO, JOB
UNION ALL SELECT DEPTNO, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO
UNION ALL SELECT NULL, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20);`,
  }),
  run({
    id: 'qs-cube-rows', topic: '그룹 함수 · CUBE', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT DEPTNO, JOB, SUM(SAL)\nFROM EMP\nWHERE DEPTNO IN (10, 20)\nGROUP BY CUBE(DEPTNO, JOB);`,
    answers: ['13'],
    explain: 'CUBE(A, B)는 (A, B), (A), (B), () 모든 조합이에요. 6행 + 부서별 2행 + 직무별 4행(부장·과장·대리·사원) + 전체 1행 = 13행이에요.',
    check: `SELECT DEPTNO, JOB, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO, JOB
UNION ALL SELECT DEPTNO, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO
UNION ALL SELECT NULL, JOB, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY JOB
UNION ALL SELECT NULL, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20);`,
  }),
  run({
    id: 'qs-grouping-sets-rows', topic: '그룹 함수 · GROUPING SETS', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT DEPTNO, JOB, SUM(SAL)\nFROM EMP\nWHERE DEPTNO IN (10, 20)\nGROUP BY GROUPING SETS(DEPTNO, JOB);`,
    answers: ['6'],
    explain: 'GROUPING SETS(A, B)는 A별 집계와 B별 집계만 각각 만들고 전체 합계는 없어요. 부서별 2행 + 직무별 4행 = 6행이에요.',
    check: `SELECT DEPTNO, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO
UNION ALL SELECT NULL, JOB, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY JOB;`,
  }),
  run({
    id: 'qs-rollup-composite', topic: '그룹 함수 · ROLLUP 괄호 묶음', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT DEPTNO, JOB, SUM(SAL)\nFROM EMP\nWHERE DEPTNO IN (10, 20)\nGROUP BY ROLLUP((DEPTNO, JOB));`,
    answers: ['7'],
    explain: '괄호로 묶은 (DEPTNO, JOB)은 하나의 단위로 취급돼서 (DEPTNO, JOB)과 () 두 단계만 생겨요. 6행 + 전체 합계 1행 = 7행이에요.',
    check: `SELECT DEPTNO, JOB, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20) GROUP BY DEPTNO, JOB
UNION ALL SELECT NULL, NULL, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 20);`,
  }),
  run({
    id: 'qs-grouping-func', topic: '그룹 함수 · GROUPING', tables: EMP_T,
    query: `SELECT DEPTNO, GROUPING(DEPTNO), SUM(SAL)\nFROM EMP\nWHERE DEPTNO IN (10, 30)\nGROUP BY ROLLUP(DEPTNO)\nORDER BY DEPTNO;`,
    answers: ['10 0 1200, 30 0 100, NULL 1 1300'],
    explain: 'GROUPING(컬럼)은 그 컬럼이 집계(소계·합계)되어 NULL로 표시된 행에서 1, 아니면 0이에요. 전체 합계 행은 DEPTNO가 NULL이라 정렬 시 맨 뒤예요.',
    check: `SELECT * FROM (SELECT DEPTNO, 0, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 30) GROUP BY DEPTNO
UNION ALL SELECT NULL, 1, SUM(SAL) FROM EMP WHERE DEPTNO IN (10, 30)) ORDER BY 1 NULLS LAST;`,
  }),
  run({
    id: 'qs-pivot', topic: '그룹 함수 · PIVOT', tables: SALES_T,
    query: `SELECT *\nFROM (SELECT REGION, QTR, AMT FROM SALES)\nPIVOT (SUM(AMT) FOR QTR IN (1 AS Q1, 2 AS Q2, 3 AS Q3))\nWHERE REGION = '부산';`,
    answers: ['부산 150 50 NULL'],
    explain: 'PIVOT은 QTR 값을 열(Q1, Q2, Q3)로 돌리고 나머지 컬럼(REGION)으로 그룹을 만들어요. 부산은 3분기 데이터가 없어서 Q3이 NULL이에요.',
    check: `SELECT REGION, SUM(CASE WHEN QTR = 1 THEN AMT END), SUM(CASE WHEN QTR = 2 THEN AMT END), SUM(CASE WHEN QTR = 3 THEN AMT END)
FROM SALES GROUP BY REGION HAVING REGION = '부산';`,
  }),
];

const join = [
  run({
    id: 'qs-left-join-on-filter', topic: '조인 · OUTER JOIN의 ON 조건', tables: EMP_DEPT_T,
    query: `SELECT D.DEPTNO, COUNT(E.EMPNO)\nFROM DEPT D LEFT OUTER JOIN EMP E\n  ON D.DEPTNO = E.DEPTNO AND E.SAL >= 300\nGROUP BY D.DEPTNO\nORDER BY D.DEPTNO;`,
    answers: ['10 3, 20 1, 30 0, 40 0'],
    explain: 'ON 절의 조건은 조인할 짝을 고르는 조건이라 짝이 없어도 DEPT 행은 모두 남아요. 짝이 없는 부서는 E.EMPNO가 NULL이라 COUNT가 0이에요.',
  }),
  run({
    id: 'qs-left-join-where-filter', topic: '조인 · OUTER JOIN과 WHERE', tables: EMP_DEPT_T, base: ROW_COUNT,
    query: `SELECT D.DEPTNO, COUNT(E.EMPNO)\nFROM DEPT D LEFT OUTER JOIN EMP E\n  ON D.DEPTNO = E.DEPTNO\nWHERE E.SAL >= 300\nGROUP BY D.DEPTNO;`,
    answers: ['2'],
    explain: 'WHERE 조건은 조인이 끝난 뒤에 걸러서, 짝이 없어 E.SAL이 NULL인 30·40번 부서 행이 사라져요. 결국 내부 조인처럼 10, 20번 부서 2행만 남아요.',
  }),
  run({
    id: 'qs-oracle-outer-plus', topic: '조인 · 오라클 (+) 외부 조인', tables: EMP_DEPT_T,
    query: `SELECT COUNT(*)\nFROM EMP E, DEPT D\nWHERE E.DEPTNO(+) = D.DEPTNO\n  AND E.SAL(+) >= 300;`,
    answers: ['6'],
    explain: '(+)는 데이터가 없는 쪽(EMP)에 붙이고, EMP 컬럼 조건마다 (+)를 붙여야 외부 조인이 유지돼요. 10번 3행 + 20번 1행 + 짝 없는 30·40번 각 1행 = 6행이에요.',
    check: `SELECT COUNT(*) FROM DEPT D LEFT JOIN EMP E ON E.DEPTNO = D.DEPTNO AND E.SAL >= 300;`,
  }),
  run({
    id: 'qs-oracle-outer-plus-missing', topic: '조인 · 오라클 (+) 누락', tables: EMP_DEPT_T,
    query: `SELECT COUNT(*)\nFROM EMP E, DEPT D\nWHERE E.DEPTNO(+) = D.DEPTNO\n  AND E.SAL >= 300;`,
    answers: ['4'],
    explain: 'E.SAL 조건에 (+)가 빠지면 짝이 없어 NULL로 채워진 행이 그 조건에서 걸러져서 사실상 내부 조인이 돼요. SAL >= 300인 사원 4명만 남아요.',
    check: `SELECT COUNT(*) FROM DEPT D LEFT JOIN EMP E ON E.DEPTNO = D.DEPTNO WHERE E.SAL >= 300;`,
  }),
  run({
    id: 'qs-natural-join', topic: '조인 · NATURAL JOIN', tables: EMP_DEPT_T,
    query: `SELECT COUNT(*)\nFROM EMP NATURAL JOIN DEPT\nWHERE LOC = '서울';`,
    answers: ['3'],
    explain: 'NATURAL JOIN은 이름이 같은 컬럼(DEPTNO)으로 자동 등가 조인해요. 서울은 10번 부서라 3명이에요.',
  }),
  run({
    id: 'qs-non-equi-join', topic: '조인 · 비등가 조인', tables: `${EMP_T}\n\n${GRADE_T}`,
    query: `SELECT E.ENAME, S.GRADE\nFROM EMP E JOIN SALGRADE S\n  ON E.SAL BETWEEN S.LOSAL AND S.HISAL\nWHERE E.DEPTNO = 20\nORDER BY E.EMPNO;`,
    answers: ['최하은 3, 정시우 2, 강지아 2'],
    explain: '= 대신 BETWEEN 같은 범위 조건으로 조인하는 비등가 조인이에요. 400은 300~449라 3등급, 250과 150은 150~299라 2등급이에요.',
  }),
  run({
    id: 'qs-self-join', topic: '조인 · SELF JOIN', tables: EMP_T,
    query: `SELECT E.ENAME, M.ENAME\nFROM EMP E JOIN EMP M\n  ON E.MGR = M.EMPNO\nWHERE M.JOB = '과장'\nORDER BY E.EMPNO;`,
    answers: ['박도윤 이서연, 정시우 최하은, 강지아 최하은'],
    explain: '같은 테이블을 사원(E)과 관리자(M)로 두 번 써요. 관리자가 과장인 사원은 이서연(102) 밑의 박도윤과 최하은(104) 밑의 정시우·강지아예요.',
  }),
  run({
    id: 'qs-self-join-outer', topic: '조인 · SELF OUTER JOIN', tables: EMP_T,
    query: `SELECT (SELECT COUNT(*) FROM EMP E JOIN EMP M ON E.MGR = M.EMPNO),\n       (SELECT COUNT(*) FROM EMP E LEFT JOIN EMP M ON E.MGR = M.EMPNO)\nFROM DUAL;`,
    answers: ['6 8'],
    explain: '내부 조인은 MGR이 NULL인 김민준·장유나가 빠져 6행이에요. LEFT JOIN은 왼쪽(E)의 모든 사원을 남겨서 8행이에요.',
  }),
  run({
    id: 'qs-full-outer-unmatched', topic: '조인 · FULL OUTER JOIN', tables: EMP_DEPT_T,
    query: `SELECT COUNT(*)\nFROM EMP E FULL OUTER JOIN DEPT D\n  ON E.DEPTNO = D.DEPTNO\nWHERE E.EMPNO IS NULL OR D.DEPTNO IS NULL;`,
    answers: ['2'],
    explain: 'FULL OUTER JOIN은 양쪽의 짝 없는 행을 모두 남겨요. 부서가 없는 장유나와 사원이 없는 인사(40) 2행이 한쪽이 NULL이에요.',
  }),
];

const sub = [
  run({
    id: 'qs-sub-any', topic: '서브쿼리 · ANY', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE SAL > ANY (SELECT SAL FROM EMP WHERE DEPTNO = 20);`,
    answers: ['5'],
    explain: '> ANY는 서브쿼리 값 중 하나보다만 크면 참이라 최솟값(150)보다 큰 것과 같아요. 500, 400, 300, 400, 250 다섯 명이에요.',
    check: `SELECT COUNT(*) FROM EMP WHERE SAL > (SELECT MIN(SAL) FROM EMP WHERE DEPTNO = 20);`,
  }),
  run({
    id: 'qs-sub-all', topic: '서브쿼리 · ALL', tables: EMP_T,
    query: `SELECT ENAME\nFROM EMP\nWHERE SAL > ALL (SELECT SAL FROM EMP WHERE DEPTNO = 20);`,
    answers: ['김민준'],
    explain: '> ALL은 서브쿼리의 모든 값보다 커야 해서 최댓값(400)보다 큰 것과 같아요. 500인 김민준뿐이에요.',
    check: `SELECT ENAME FROM EMP WHERE SAL > (SELECT MAX(SAL) FROM EMP WHERE DEPTNO = 20);`,
  }),
  run({
    id: 'qs-sub-all-empty', topic: '서브쿼리 · ALL과 빈 결과', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE SAL > ALL (SELECT SAL FROM EMP WHERE DEPTNO = 40);`,
    answers: ['8'],
    explain: '40번 부서 사원이 없어서 서브쿼리 결과가 비어 있어요. 비교할 값이 없으면 ALL 조건은 항상 참이라 SAL이 NULL인 행까지 8행 모두 나와요.',
    check: `SELECT COUNT(*) FROM EMP WHERE NOT EXISTS (SELECT 1 FROM EMP X WHERE X.DEPTNO = 40 AND (EMP.SAL > X.SAL) IS NOT 1);`,
  }),
  run({
    id: 'qs-not-in-null-sub', topic: '서브쿼리 · NOT IN과 NULL', tables: EMP_DEPT_T,
    query: `SELECT COUNT(*)\nFROM DEPT\nWHERE DEPTNO NOT IN (SELECT DEPTNO FROM EMP);`,
    answers: ['0'],
    explain: '서브쿼리 결과에 NULL(장유나의 DEPTNO)이 있으면 NOT IN은 어떤 행에서도 참이 될 수 없어요. 인사(40)조차 나오지 않아 0이에요.',
  }),
  run({
    id: 'qs-correlated-avg', topic: '서브쿼리 · 연관 서브쿼리', tables: EMP_T,
    query: `SELECT ENAME\nFROM EMP E1\nWHERE SAL > (SELECT AVG(SAL)\n             FROM EMP E2\n             WHERE E2.DEPTNO = E1.DEPTNO)\nORDER BY EMPNO;`,
    answers: ['김민준, 최하은'],
    explain: '바깥 행의 부서마다 평균을 다시 구해요. 10번 평균 400보다 큰 김민준, 20번 평균 약 266.7보다 큰 최하은이에요.',
  }),
  run({
    id: 'qs-scalar-subquery', topic: '서브쿼리 · 스칼라 서브쿼리', tables: EMP_DEPT_T,
    query: `SELECT ENAME,\n       (SELECT DNAME FROM DEPT D WHERE D.DEPTNO = E.DEPTNO)\nFROM EMP E\nWHERE EMPNO IN (103, 108)\nORDER BY EMPNO;`,
    answers: ['박도윤 기획, 장유나 NULL'],
    explain: '스칼라 서브쿼리는 결과가 없으면 NULL을 돌려줘서 외부 조인처럼 동작해요. 그래서 장유나 행도 사라지지 않아요.',
  }),
  run({
    id: 'qs-multi-column-in', topic: '서브쿼리 · 다중 컬럼 서브쿼리', tables: EMP_T,
    query: `SELECT ENAME\nFROM EMP\nWHERE (DEPTNO, SAL) IN (SELECT DEPTNO, MAX(SAL)\n                        FROM EMP\n                        GROUP BY DEPTNO)\nORDER BY EMPNO;`,
    answers: ['김민준, 최하은, 윤서준'],
    explain: '부서와 급여 쌍이 (부서, 최고 급여)와 같은 사원이에요. DEPTNO가 NULL인 그룹은 = 비교가 UNKNOWN이라 일치하지 않아요.',
  }),
  run({
    id: 'qs-exists-null-row', topic: '서브쿼리 · EXISTS', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE EXISTS (SELECT NULL FROM DUAL);`,
    answers: ['8'],
    explain: 'EXISTS는 서브쿼리가 돌려주는 값이 아니라 행이 있는지만 봐요. NULL 값이어도 1행이 있으니 참이라 8행 모두 나와요.',
  }),
  run({
    id: 'qs-with-clause', topic: '서브쿼리 · WITH 절', tables: EMP_T,
    query: `WITH T AS (\n  SELECT DEPTNO, SUM(SAL) S FROM EMP GROUP BY DEPTNO\n)\nSELECT COUNT(*)\nFROM T\nWHERE S > (SELECT AVG(S) FROM T);`,
    answers: ['2'],
    explain: '부서별 합계는 1200, 800, 100, NULL이에요. AVG는 NULL을 빼고 2100 / 3 = 700이라 700보다 큰 그룹은 2개예요.',
  }),
];

const win = [
  run({
    id: 'qs-rank-dense-rank', topic: '윈도우 함수 · RANK / DENSE_RANK', tables: EMP_T,
    query: `SELECT R, DR\nFROM (SELECT EMPNO,\n             RANK()       OVER (ORDER BY SAL DESC) R,\n             DENSE_RANK() OVER (ORDER BY SAL DESC) DR\n      FROM EMP\n      WHERE SAL IS NOT NULL)\nWHERE EMPNO = 103;`,
    answers: ['4 3'],
    explain: '급여는 500, 400, 400, 300 순이에요. RANK는 공동 2위 다음 순위를 건너뛰어 4, DENSE_RANK는 건너뛰지 않아 3이에요.',
  }),
  run({
    id: 'qs-rank-null-desc', topic: '윈도우 함수 · 순위와 NULL', tables: EMP_T,
    query: `SELECT ENAME\nFROM (SELECT ENAME, RANK() OVER (ORDER BY SAL DESC) RK\n      FROM EMP)\nWHERE RK = 1;`,
    answers: ['장유나'],
    explain: '오라클은 NULL을 가장 큰 값으로 보기 때문에 내림차순에서 SAL이 NULL인 장유나가 1위예요. 막으려면 DESC NULLS LAST를 써야 해요.',
    check: `SELECT ENAME FROM (SELECT ENAME, RANK() OVER (ORDER BY SAL DESC NULLS FIRST) RK FROM EMP) WHERE RK = 1;`,
  }),
  run({
    id: 'qs-row-number-partition', topic: '윈도우 함수 · PARTITION BY', tables: EMP_T,
    query: `SELECT DEPTNO, ENAME\nFROM (SELECT DEPTNO, ENAME,\n             ROW_NUMBER() OVER (PARTITION BY DEPTNO ORDER BY SAL) RN\n      FROM EMP\n      WHERE DEPTNO IS NOT NULL)\nWHERE RN = 1\nORDER BY DEPTNO;`,
    answers: ['10 박도윤, 20 강지아, 30 윤서준'],
    explain: 'PARTITION BY로 부서마다 번호를 1부터 다시 매겨요. 급여 오름차순 1번이니 부서별 최저 급여자예요.',
  }),
  run({
    id: 'qs-sum-over-range-default', topic: '윈도우 함수 · 기본 윈도우(RANGE)', tables: EMP_T,
    query: `SELECT CS\nFROM (SELECT EMPNO, SUM(SAL) OVER (ORDER BY SAL) CS\n      FROM EMP\n      WHERE DEPTNO IN (10, 20))\nWHERE EMPNO = 102;`,
    answers: ['1500'],
    explain: 'ORDER BY만 쓰면 기본 범위가 RANGE UNBOUNDED PRECEDING ~ CURRENT ROW라 같은 값(400)인 행은 함께 더해져요. 150 + 250 + 300 + 400 + 400 = 1500이에요.',
  }),
  run({
    id: 'qs-sum-over-rows', topic: '윈도우 함수 · ROWS 누적합', tables: EMP_T,
    query: `SELECT CS\nFROM (SELECT EMPNO,\n             SUM(SAL) OVER (ORDER BY SAL, EMPNO\n                            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) CS\n      FROM EMP\n      WHERE DEPTNO IN (10, 20))\nWHERE EMPNO = 102;`,
    answers: ['1100'],
    explain: 'ROWS는 물리적인 행 단위라 현재 행까지만 더해요. 순서는 150, 250, 300, 400(102), 400(104), 500이라 102까지 합은 1100이에요.',
  }),
  run({
    id: 'qs-range-offset', topic: '윈도우 함수 · RANGE 값 범위', tables: EMP_T,
    query: `SELECT S\nFROM (SELECT EMPNO,\n             SUM(SAL) OVER (ORDER BY SAL\n                            RANGE BETWEEN 100 PRECEDING AND 100 FOLLOWING) S\n      FROM EMP\n      WHERE DEPTNO IN (10, 20))\nWHERE EMPNO = 103;`,
    answers: ['1350'],
    explain: 'RANGE는 값 기준이라 103(SAL 300)의 범위는 200~400이에요. 그 안의 250, 300, 400, 400을 더해 1350이에요.',
  }),
  run({
    id: 'qs-lag-lead', topic: '윈도우 함수 · LAG / LEAD', tables: SALES_T,
    query: `SELECT QTR,\n       LAG(AMT) OVER (ORDER BY QTR),\n       LEAD(AMT, 1, 0) OVER (ORDER BY QTR)\nFROM SALES\nWHERE REGION = '서울'\nORDER BY QTR;`,
    answers: ['1 NULL 200, 2 100 200, 3 200 0'],
    explain: 'LAG는 이전 행, LEAD는 다음 행 값이에요. 첫 행의 LAG는 이전 행이 없어 NULL이고, LEAD의 세 번째 인수 0은 다음 행이 없을 때의 기본값이에요.',
  }),
  run({
    id: 'qs-first-last-value', topic: '윈도우 함수 · FIRST_VALUE / LAST_VALUE', tables: EMP_T,
    query: `SELECT F, L\nFROM (SELECT EMPNO,\n             FIRST_VALUE(SAL) OVER (ORDER BY SAL) F,\n             LAST_VALUE(SAL)  OVER (ORDER BY SAL) L\n      FROM EMP\n      WHERE DEPTNO = 10)\nWHERE EMPNO = 102;`,
    answers: ['300 400'],
    explain: '기본 윈도우가 처음 ~ 현재 행까지라 LAST_VALUE는 전체 마지막(500)이 아니라 현재 행 값(400)이에요. 끝까지 보려면 UNBOUNDED FOLLOWING을 지정해야 해요.',
  }),
  run({
    id: 'qs-percent-rank', topic: '윈도우 함수 · PERCENT_RANK', tables: SALES_T,
    query: `SELECT PR\nFROM (SELECT REGION, QTR,\n             PERCENT_RANK() OVER (ORDER BY AMT) PR\n      FROM SALES)\nWHERE REGION = '서울' AND QTR = 2;`,
    answers: ['0.6', '.6'],
    explain: 'PERCENT_RANK는 (순위 - 1) / (전체 행 수 - 1)이에요. 200은 50, 100, 150 다음이라 RANK 4이고 (4 - 1) / (6 - 1) = 0.6이에요.',
  }),
  run({
    id: 'qs-window-after-where', topic: '윈도우 함수 · 실행 순서', tables: EMP_T,
    query: `SELECT EMPNO, COUNT(*) OVER (PARTITION BY JOB)\nFROM EMP\nWHERE EMPNO IN (101, 102, 106)\nORDER BY EMPNO;`,
    answers: ['101 1, 102 1, 106 1'],
    explain: '윈도우 함수는 WHERE로 걸러진 뒤의 행만 대상으로 계산해요. 남은 3명의 직무가 모두 달라서 각 파티션은 1명씩이에요.',
  }),
];

const HIER_CTE = `WITH RECURSIVE H(EMPNO, LV) AS (
  SELECT EMPNO, 1 FROM EMP WHERE EMPNO = 101
  UNION ALL SELECT E.EMPNO, H.LV + 1 FROM EMP E JOIN H ON E.MGR = H.EMPNO)`;

const hier = [
  run({
    id: 'qs-rownum-greater', topic: '계층·Top-N · ROWNUM 조건', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE ROWNUM > 1;`,
    answers: ['0'],
    explain: 'ROWNUM은 조건을 통과한 행에만 1부터 붙어요. 첫 행이 ROWNUM 1로 > 1에서 탈락하면 다음 행도 다시 1이 되어 계속 탈락해서 0건이에요.',
  }),
  run({
    id: 'qs-topn-null-first', topic: '계층·Top-N · ROWNUM Top-N과 NULL', tables: EMP_T,
    query: `SELECT ENAME\nFROM (SELECT ENAME FROM EMP ORDER BY SAL DESC)\nWHERE ROWNUM <= 2;`,
    answers: ['장유나, 김민준'],
    explain: '인라인 뷰에서 먼저 정렬한 뒤 ROWNUM으로 자르는 올바른 Top-N 방식이에요. 다만 오라클 내림차순은 NULL이 맨 앞이라 SAL이 NULL인 장유나가 1등이에요.',
    check: `SELECT ENAME FROM EMP ORDER BY SAL DESC NULLS FIRST LIMIT 2;`,
  }),
  run({
    id: 'qs-rownum-before-order', topic: '계층·Top-N · ROWNUM과 ORDER BY 순서', tables: EMP_T,
    base: `${RESULT} (EMP의 행은 표에 보이는 순서대로 저장되어 있고, 그 순서로 읽힌다고 가정한다)`,
    query: `SELECT EMPNO\nFROM EMP\nWHERE ROWNUM <= 3\nORDER BY SAL;`,
    answers: ['103, 102, 101'],
    explain: 'ROWNUM은 WHERE 단계에서 붙고 ORDER BY는 그 뒤에 실행돼요. 그래서 먼저 읽힌 3행(101, 102, 103)을 고른 다음 급여순으로 정렬해요.',
    check: `SELECT EMPNO FROM (SELECT * FROM EMP ORDER BY rowid LIMIT 3) ORDER BY SAL;`,
  }),
  run({
    id: 'qs-rownum-paging', topic: '계층·Top-N · ROWNUM 페이징', tables: EMP_T,
    query: `SELECT EMPNO\nFROM (SELECT ROWNUM RN, EMPNO\n      FROM (SELECT EMPNO FROM EMP ORDER BY EMPNO DESC))\nWHERE RN BETWEEN 3 AND 4;`,
    answers: ['106, 105'],
    explain: '정렬한 결과에 ROWNUM을 붙여 RN이라는 일반 컬럼으로 만든 뒤 바깥에서 거르면 중간 범위도 조회할 수 있어요. 108, 107, 106, 105 중 3~4번째예요.',
    check: `SELECT EMPNO FROM (SELECT ROW_NUMBER() OVER (ORDER BY EMPNO DESC) RN, EMPNO FROM EMP) WHERE RN BETWEEN 3 AND 4 ORDER BY RN;`,
  }),
  run({
    id: 'qs-fetch-with-ties', topic: '계층·Top-N · FETCH WITH TIES', tables: EMP_T, base: ROW_COUNT,
    query: `SELECT EMPNO, SAL\nFROM EMP\nWHERE SAL IS NOT NULL\nORDER BY SAL DESC\nFETCH FIRST 2 ROWS WITH TIES;`,
    answers: ['3'],
    explain: 'WITH TIES는 마지막 행(2번째, 400)과 정렬 값이 같은 행까지 함께 돌려줘요. 500, 400, 400 세 행이에요.',
    check: `SELECT EMPNO FROM (SELECT EMPNO, RANK() OVER (ORDER BY SAL DESC) R FROM EMP WHERE SAL IS NOT NULL) WHERE R <= 2;`,
  }),
  run({
    id: 'qs-offset-fetch', topic: '계층·Top-N · OFFSET / FETCH', tables: EMP_T,
    query: `SELECT EMPNO\nFROM EMP\nORDER BY EMPNO\nOFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;`,
    answers: ['103, 104'],
    explain: 'OFFSET 2 ROWS로 앞의 2행(101, 102)을 건너뛰고 다음 2행만 가져와요.',
    check: `SELECT EMPNO FROM EMP ORDER BY EMPNO LIMIT 2 OFFSET 2;`,
  }),
  run({
    id: 'qs-connect-by-level', topic: '계층·Top-N · CONNECT BY와 LEVEL', tables: EMP_T,
    query: `SELECT COUNT(*), MAX(LEVEL)\nFROM EMP\nSTART WITH MGR IS NULL\nCONNECT BY PRIOR EMPNO = MGR;`,
    answers: ['8 4'],
    explain: '루트는 MGR이 NULL인 김민준과 장유나 두 명이고, 부모 EMPNO = 자식 MGR로 내려가며 모든 사원을 한 번씩 방문해요. 가장 깊은 경로는 101 → 102 → 103 → 107로 LEVEL 4예요.',
    check: `WITH RECURSIVE H(EMPNO, LV) AS (SELECT EMPNO, 1 FROM EMP WHERE MGR IS NULL
  UNION ALL SELECT E.EMPNO, H.LV + 1 FROM EMP E JOIN H ON E.MGR = H.EMPNO)
SELECT COUNT(*), MAX(LV) FROM H;`,
  }),
  run({
    id: 'qs-connect-by-reverse', topic: '계층·Top-N · 역방향 전개', tables: EMP_T,
    query: `SELECT ENAME\nFROM EMP\nSTART WITH EMPNO = 107\nCONNECT BY PRIOR MGR = EMPNO;`,
    answers: ['윤서준, 박도윤, 이서연, 김민준'],
    explain: 'PRIOR MGR = EMPNO는 현재 행의 MGR을 EMPNO로 갖는 행, 즉 상위 관리자를 찾아 올라가는 역방향 전개예요. 107에서 시작해 103, 102, 101 순으로 올라가요.',
    check: `WITH RECURSIVE H(EMPNO, ENAME, MGR, LV) AS (SELECT EMPNO, ENAME, MGR, 1 FROM EMP WHERE EMPNO = 107
  UNION ALL SELECT E.EMPNO, E.ENAME, E.MGR, H.LV + 1 FROM EMP E JOIN H ON E.EMPNO = H.MGR)
SELECT ENAME FROM H ORDER BY LV;`,
  }),
  run({
    id: 'qs-connect-by-prune', topic: '계층·Top-N · CONNECT BY 절 조건', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nSTART WITH EMPNO = 101\nCONNECT BY PRIOR EMPNO = MGR AND EMPNO <> 102;`,
    answers: ['4'],
    explain: 'CONNECT BY 절의 조건은 전개 자체를 막아서 102와 그 아래(103, 107)까지 통째로 빠져요. 101, 104, 105, 106 네 명이에요.',
    check: `WITH RECURSIVE H(EMPNO) AS (SELECT 101
  UNION ALL SELECT E.EMPNO FROM EMP E JOIN H ON E.MGR = H.EMPNO AND E.EMPNO <> 102)
SELECT COUNT(*) FROM H;`,
  }),
  run({
    id: 'qs-connect-by-where', topic: '계층·Top-N · 계층 질의의 WHERE', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE EMPNO <> 102\nSTART WITH EMPNO = 101\nCONNECT BY PRIOR EMPNO = MGR;`,
    answers: ['6'],
    explain: '계층 질의에서 WHERE는 전개가 다 끝난 뒤 결과 행만 걸러요. 102 한 명만 빠지고 그 아래 103, 107은 남아서 7 - 1 = 6이에요.',
    check: `${HIER_CTE}\nSELECT COUNT(*) FROM H WHERE EMPNO <> 102;`,
  }),
  run({
    id: 'qs-connect-by-isleaf', topic: '계층·Top-N · CONNECT_BY_ISLEAF', tables: EMP_T,
    query: `SELECT COUNT(*)\nFROM EMP\nWHERE CONNECT_BY_ISLEAF = 1\nSTART WITH EMPNO = 101\nCONNECT BY PRIOR EMPNO = MGR;`,
    answers: ['3'],
    explain: 'CONNECT_BY_ISLEAF는 자식이 없는 리프 노드에서 1이에요. 101 아래에서 부하가 없는 사원은 107, 105, 106 세 명이에요.',
    check: `${HIER_CTE}\nSELECT COUNT(*) FROM H WHERE NOT EXISTS (SELECT 1 FROM EMP C WHERE C.MGR = H.EMPNO);`,
  }),
  run({
    id: 'qs-sys-connect-by-path', topic: '계층·Top-N · SYS_CONNECT_BY_PATH', tables: EMP_T,
    query: `SELECT SYS_CONNECT_BY_PATH(EMPNO, '/')\nFROM EMP\nWHERE EMPNO = 107\nSTART WITH MGR IS NULL\nCONNECT BY PRIOR EMPNO = MGR;`,
    answers: ['/101/102/103/107'],
    explain: 'SYS_CONNECT_BY_PATH는 루트부터 현재 행까지의 값을 구분자로 이어 붙여요. 각 값 앞에 구분자가 붙어서 /로 시작해요.',
    check: `WITH RECURSIVE H(EMPNO, P) AS (SELECT EMPNO, '/' || EMPNO FROM EMP WHERE MGR IS NULL
  UNION ALL SELECT E.EMPNO, H.P || '/' || E.EMPNO FROM EMP E JOIN H ON E.MGR = H.EMPNO)
SELECT P FROM H WHERE EMPNO = 107;`,
  }),
];

const dml = [
  run({
    id: 'qs-update-nvl', topic: 'DML·TCL · UPDATE', tables: EMP_T,
    query: `UPDATE EMP SET COMM = NVL(COMM, 0) + 10 WHERE DEPTNO = 20;\nSELECT SUM(COMM) FROM EMP;`,
    answers: ['180'],
    explain: '20번 부서의 COMM은 0 → 10, 100 → 110, NULL → 10이 돼요. 여기에 이서연의 50을 더하면 180이에요.',
    check: `UPDATE EMP SET COMM = ifnull(COMM, 0) + 10 WHERE DEPTNO = 20;\nSELECT SUM(COMM) FROM EMP;`,
  }),
  run({
    id: 'qs-ctas-structure', topic: 'DML·TCL · CTAS', tables: EMP_T,
    query: `CREATE TABLE EMP_BAK AS SELECT * FROM EMP WHERE 1 = 2;\nINSERT INTO EMP_BAK SELECT * FROM EMP WHERE DEPTNO = 10;\nSELECT COUNT(*) FROM EMP_BAK;`,
    answers: ['3'],
    explain: 'WHERE 1 = 2는 항상 거짓이라 구조만 복사된 빈 테이블이 만들어져요. 이후 INSERT ... SELECT로 10번 부서 3행이 들어가요.',
  }),
  run({
    id: 'qs-merge', topic: 'DML·TCL · MERGE', tables: MERGE_T,
    query: `MERGE INTO TGT T\nUSING SRC S\n   ON (T.ID = S.ID)\nWHEN MATCHED THEN\n  UPDATE SET T.VAL = S.VAL\nWHEN NOT MATCHED THEN\n  INSERT (ID, VAL) VALUES (S.ID, S.VAL);\nSELECT COUNT(*), SUM(VAL) FROM TGT;`,
    answers: ['4 640'],
    explain: 'ID 2는 일치해서 200으로 수정되고, ID 4는 일치하지 않아 새로 들어가요. 10 + 200 + 30 + 400 = 640이에요.',
    check: `INSERT INTO TGT (ID, VAL) SELECT ID, VAL FROM SRC WHERE true ON CONFLICT(ID) DO UPDATE SET VAL = excluded.VAL;\nSELECT COUNT(*), SUM(VAL) FROM TGT;`,
  }),
  run({
    id: 'qs-merge-delete', topic: 'DML·TCL · MERGE의 DELETE 절', tables: MERGE_T,
    query: `MERGE INTO TGT T\nUSING SRC S\n   ON (T.ID = S.ID)\nWHEN MATCHED THEN\n  UPDATE SET T.VAL = S.VAL\n  DELETE WHERE T.VAL > 100\nWHEN NOT MATCHED THEN\n  INSERT (ID, VAL) VALUES (S.ID, S.VAL);\nSELECT COUNT(*), SUM(VAL) FROM TGT;`,
    answers: ['3 440'],
    explain: 'DELETE WHERE는 MATCHED로 수정된 행에만, 수정된 값으로 평가돼요. ID 2는 200이 되어 삭제되고, 새로 INSERT된 ID 4(400)는 대상이 아니라 남아요.',
    check: `CREATE TEMP TABLE M AS SELECT ID FROM TGT;
UPDATE TGT SET VAL = (SELECT VAL FROM SRC WHERE SRC.ID = TGT.ID) WHERE ID IN (SELECT ID FROM SRC);
DELETE FROM TGT WHERE ID IN (SELECT ID FROM SRC) AND VAL > 100;
INSERT INTO TGT SELECT ID, VAL FROM SRC WHERE ID NOT IN (SELECT ID FROM M);
SELECT COUNT(*), SUM(VAL) FROM TGT;`,
  }),
  run({
    id: 'qs-savepoint-sp2', topic: 'DML·TCL · SAVEPOINT', tables: DEPT_T,
    query: `INSERT INTO DEPT VALUES (50, '재무', '인천');\nSAVEPOINT SP1;\nDELETE FROM DEPT WHERE DEPTNO >= 30;\nSAVEPOINT SP2;\nINSERT INTO DEPT VALUES (60, '법무', '울산');\nROLLBACK TO SP2;\nCOMMIT;\nSELECT COUNT(*) FROM DEPT;`,
    answers: ['2'],
    explain: 'ROLLBACK TO SP2는 SP2 이후 작업(60번 INSERT)만 취소해요. 50번 추가 후 30·40·50번이 삭제된 상태가 커밋되어 10, 20번 2행이에요.',
    check: `BEGIN;
INSERT INTO DEPT VALUES (50, '재무', '인천');
SAVEPOINT SP1;
DELETE FROM DEPT WHERE DEPTNO >= 30;
SAVEPOINT SP2;
INSERT INTO DEPT VALUES (60, '법무', '울산');
ROLLBACK TO SP2;
COMMIT;
SELECT COUNT(*) FROM DEPT;`,
  }),
  run({
    id: 'qs-savepoint-sp1', topic: 'DML·TCL · ROLLBACK TO', tables: DEPT_T,
    query: `DELETE FROM DEPT WHERE DEPTNO = 40;\nSAVEPOINT A;\nUPDATE DEPT SET LOC = '세종' WHERE DEPTNO = 30;\nSAVEPOINT B;\nDELETE FROM DEPT WHERE DEPTNO = 30;\nROLLBACK TO A;\nSELECT COUNT(*), COUNT(CASE WHEN LOC = '세종' THEN 1 END) FROM DEPT;`,
    answers: ['3 0'],
    explain: 'ROLLBACK TO A는 A 이후의 UPDATE와 DELETE를 모두 취소해요. A 이전에 한 40번 삭제는 남아서 3행이고, 위치가 세종인 행은 없어요.',
    check: `BEGIN;
DELETE FROM DEPT WHERE DEPTNO = 40;
SAVEPOINT A;
UPDATE DEPT SET LOC = '세종' WHERE DEPTNO = 30;
SAVEPOINT B;
DELETE FROM DEPT WHERE DEPTNO = 30;
ROLLBACK TO A;
SELECT COUNT(*), COUNT(CASE WHEN LOC = '세종' THEN 1 END) FROM DEPT;`,
  }),
  run({
    id: 'qs-ddl-autocommit', topic: 'DML·TCL · DDL 자동 커밋', tables: DEPT_T,
    query: `INSERT INTO DEPT VALUES (50, '재무', '인천');\nCREATE TABLE TMP (A NUMBER);\nROLLBACK;\nSELECT COUNT(*) FROM DEPT;`,
    answers: ['5'],
    explain: '오라클에서 CREATE 같은 DDL은 실행 전후로 자동 커밋돼요. 그래서 앞의 INSERT가 이미 확정되어 ROLLBACK해도 5행이에요.',
    check: `BEGIN;
INSERT INTO DEPT VALUES (50, '재무', '인천');
COMMIT;
CREATE TABLE TMP (A NUMBER);
SELECT COUNT(*) FROM DEPT;`,
  }),
  run({
    id: 'qs-truncate-rollback', topic: 'DML·TCL · TRUNCATE', tables: EMP_T,
    query: `TRUNCATE TABLE EMP;\nROLLBACK;\nSELECT COUNT(*) FROM EMP;`,
    answers: ['0'],
    explain: 'TRUNCATE는 DDL이라 자동 커밋되어 ROLLBACK으로 되돌릴 수 없어요. DELETE였다면 ROLLBACK 후 8행이 그대로 남아요.',
    check: `DELETE FROM EMP;\nSELECT COUNT(*) FROM EMP;`,
  }),
  run({
    id: 'qs-constraint-pk-notnull', topic: 'DML·TCL · 제약조건 위반', base: SCRIPT_ERR,
    query: `CREATE TABLE MEMBER (\n  ID NUMBER PRIMARY KEY,\n  NM VARCHAR2(10) NOT NULL\n);\nINSERT INTO MEMBER VALUES (1, 'A');\nINSERT INTO MEMBER VALUES (1, 'B');\nINSERT INTO MEMBER VALUES (2, '');\nINSERT INTO MEMBER VALUES (NULL, 'C');\nINSERT INTO MEMBER VALUES (3, 'D');\nSELECT COUNT(*) FROM MEMBER;`,
    answers: ['2'],
    explain: "ID 1 중복은 PK 위반, NULL ID도 PK(NOT NULL + UNIQUE) 위반이에요. 오라클은 ''를 NULL로 보기 때문에 (2, '')도 NOT NULL 위반이라 (1, 'A'), (3, 'D')만 남아요.",
    check: `CREATE TABLE MEMBER (ID NUMBER NOT NULL PRIMARY KEY, NM VARCHAR2(10) NOT NULL);
INSERT INTO MEMBER VALUES (1, 'A');
INSERT INTO MEMBER VALUES (1, 'B');
INSERT INTO MEMBER VALUES (2, NULL);
INSERT INTO MEMBER VALUES (NULL, 'C');
INSERT INTO MEMBER VALUES (3, 'D');
SELECT COUNT(*) FROM MEMBER;`,
  }),
  run({
    id: 'qs-fk-cascade', topic: 'DML·TCL · ON DELETE CASCADE',
    query: `CREATE TABLE P (PID NUMBER PRIMARY KEY);\nCREATE TABLE C (\n  CID NUMBER PRIMARY KEY,\n  PID NUMBER REFERENCES P(PID) ON DELETE CASCADE\n);\nINSERT INTO P VALUES (1);\nINSERT INTO P VALUES (2);\nINSERT INTO C VALUES (10, 1);\nINSERT INTO C VALUES (11, 1);\nINSERT INTO C VALUES (12, 2);\nINSERT INTO C VALUES (13, NULL);\nDELETE FROM P WHERE PID = 1;\nSELECT COUNT(*) FROM C;`,
    answers: ['2'],
    explain: 'ON DELETE CASCADE라 부모 1이 삭제되면 그것을 참조하던 자식 10, 11도 함께 삭제돼요. 외래키 값이 NULL인 13은 참조가 없어서 남아요.',
  }),
  run({
    id: 'qs-fk-restrict', topic: 'DML·TCL · 참조 무결성 위반', base: SCRIPT_ERR,
    query: `CREATE TABLE P (PID NUMBER PRIMARY KEY);\nCREATE TABLE C (\n  CID NUMBER PRIMARY KEY,\n  PID NUMBER REFERENCES P(PID)\n);\nINSERT INTO P VALUES (1);\nINSERT INTO P VALUES (2);\nINSERT INTO C VALUES (10, 2);\nDELETE FROM P WHERE PID = 2;\nINSERT INTO C VALUES (11, 3);\nINSERT INTO C VALUES (12, NULL);\nSELECT (SELECT COUNT(*) FROM P), (SELECT COUNT(*) FROM C) FROM DUAL;`,
    answers: ['2 2'],
    explain: '자식이 참조 중인 부모 2는 기본 옵션에서 삭제할 수 없고, 없는 부모 3을 참조하는 INSERT도 실패해요. 외래키에 NULL은 허용되어 (12, NULL)은 들어가요.',
  }),
  run({
    id: 'qs-check-null', topic: 'DML·TCL · CHECK 제약조건', base: SCRIPT_ERR,
    query: `CREATE TABLE PERSON (\n  ID  NUMBER PRIMARY KEY,\n  AGE NUMBER CHECK (AGE >= 0)\n);\nINSERT INTO PERSON VALUES (1, 10);\nINSERT INTO PERSON VALUES (2, -1);\nINSERT INTO PERSON VALUES (3, NULL);\nSELECT COUNT(*) FROM PERSON;`,
    answers: ['2'],
    explain: 'CHECK는 조건이 거짓(FALSE)일 때만 위반이에요. NULL >= 0은 UNKNOWN이라 통과해서 (1, 10)과 (3, NULL) 2행이 들어가요.',
  }),
];

const blanks = [
  // SQL 기본
  blank({
    id: 'qs-blank-escape', topic: 'SQL 기본 · LIKE ESCAPE',
    code: String.raw`-- CODE가 'A_'로 시작하는 행 조회 (언더바 _를 와일드카드가 아닌 문자 그대로 비교)
SELECT *
FROM PRODUCT
WHERE CODE LIKE 'A\_%' (가) '\';`,
    answers: ['ESCAPE'],
    explain: 'LIKE에서 _는 한 글자, %는 여러 글자 와일드카드예요. ESCAPE로 지정한 문자 뒤의 _나 %는 일반 문자로 취급돼요.',
  }),
  blank({
    id: 'qs-blank-nulls-first', topic: 'SQL 기본 · NULL 정렬 위치',
    code: String.raw`-- COMM 오름차순으로 정렬하되 NULL을 맨 앞에 표시 (오라클)
SELECT ENAME, COMM
FROM EMP
ORDER BY COMM (가);`,
    answers: ['NULLS FIRST'],
    explain: '오라클은 NULL을 가장 큰 값으로 봐서 오름차순이면 맨 뒤에 와요. NULLS FIRST / NULLS LAST로 위치를 직접 정할 수 있어요.',
  }),
  blank({
    id: 'qs-blank-minus', topic: 'SQL 기본 · 차집합',
    code: String.raw`-- 사원이 한 명도 없는 부서 번호 (DEPT에는 있고 EMP에는 없는 값, 오라클)
SELECT DEPTNO FROM DEPT
(가)
SELECT DEPTNO FROM EMP;`,
    answers: ['MINUS', 'EXCEPT'],
    explain: '앞 결과에서 뒤 결과를 뺀 차집합은 오라클에서 MINUS(표준 SQL은 EXCEPT)예요. 결과의 중복도 제거돼요.',
  }),
  // SQL 함수
  blank({
    id: 'qs-blank-nvl', topic: 'SQL 함수 · NVL', prompt: FUNC,
    code: String.raw`-- COMM이 NULL이면 0으로 바꿔서 계산 (오라클 전용, 인수 2개)
SELECT ENAME, SAL + (가)(COMM, 0)
FROM EMP;`,
    answers: ['NVL'],
    explain: 'NVL(값, 대체값)은 값이 NULL일 때 대체값을 돌려줘요. 표준 함수로는 COALESCE(COMM, 0)도 같은 결과예요.',
  }),
  blank({
    id: 'qs-blank-nvl2', topic: 'SQL 함수 · NVL2', prompt: FUNC,
    code: String.raw`-- COMM이 NULL이 아니면 '있음', NULL이면 '없음'
SELECT ENAME, (가)(COMM, '있음', '없음')
FROM EMP;`,
    answers: ['NVL2'],
    explain: 'NVL2(값, A, B)는 값이 NULL이 아니면 A, NULL이면 B를 돌려줘요.',
  }),
  blank({
    id: 'qs-blank-decode', topic: 'SQL 함수 · DECODE', prompt: FUNC,
    code: String.raw`-- 10이면 '기획', 20이면 '영업', 그 외는 '기타' (오라클 전용 함수)
SELECT ENAME, (가)(DEPTNO, 10, '기획', 20, '영업', '기타')
FROM EMP;`,
    answers: ['DECODE'],
    explain: "DECODE(컬럼, 값1, 결과1, 값2, 결과2, 기본값)은 CASE 컬럼 WHEN 값1 THEN 결과1 ... ELSE 기본값 END와 같아요.",
  }),
  blank({
    id: 'qs-blank-coalesce', topic: 'SQL 함수 · COALESCE', prompt: FUNC,
    code: String.raw`-- COMM, MGR 순서로 NULL이 아닌 첫 번째 값, 둘 다 NULL이면 0
SELECT ENAME, (가)(COMM, MGR, 0)
FROM EMP;`,
    answers: ['COALESCE'],
    explain: 'COALESCE는 인수를 왼쪽부터 보면서 NULL이 아닌 첫 번째 값을 돌려줘요. 인수 개수에 제한이 없어요.',
  }),
  blank({
    id: 'qs-blank-lpad', topic: 'SQL 함수 · LPAD', prompt: FUNC,
    code: String.raw`-- 사번을 6자리로 맞추고 앞을 0으로 채움 (101 → 000101)
SELECT (가)(EMPNO, 6, '0')
FROM EMP;`,
    answers: ['LPAD'],
    explain: 'LPAD(값, 길이, 채울 문자)는 왼쪽을 채워 지정 길이로 맞춰요. 오른쪽을 채우는 함수는 RPAD예요.',
  }),
  // 그룹 함수
  blank({
    id: 'qs-blank-having', topic: '그룹 함수 · HAVING',
    code: String.raw`-- 사원이 2명 이상인 직무만 조회
SELECT JOB, COUNT(*)
FROM EMP
GROUP BY JOB
(가) COUNT(*) >= 2;`,
    answers: ['HAVING'],
    explain: '집계 결과에 대한 조건은 WHERE가 아니라 GROUP BY 뒤의 HAVING에 써요.',
  }),
  blank({
    id: 'qs-blank-rollup', topic: '그룹 함수 · ROLLUP',
    code: String.raw`-- (부서, 직무)별 합계 + 부서별 소계 + 전체 합계 (직무별 소계는 없음)
SELECT DEPTNO, JOB, SUM(SAL)
FROM EMP
GROUP BY (가)(DEPTNO, JOB);`,
    answers: ['ROLLUP'],
    explain: 'ROLLUP은 나열한 순서대로 오른쪽부터 하나씩 빼며 계층적인 소계를 만들어서 인수 순서가 결과에 영향을 줘요.',
  }),
  blank({
    id: 'qs-blank-cube', topic: '그룹 함수 · CUBE',
    code: String.raw`-- 부서별, 직무별, (부서, 직무)별 소계와 전체 합계를 모두 조회
SELECT DEPTNO, JOB, SUM(SAL)
FROM EMP
GROUP BY (가)(DEPTNO, JOB);`,
    answers: ['CUBE'],
    explain: 'CUBE는 나열한 컬럼으로 만들 수 있는 모든 조합의 소계를 만들어요. 컬럼이 n개면 2^n가지 묶음이 생겨요.',
  }),
  blank({
    id: 'qs-blank-grouping-sets', topic: '그룹 함수 · GROUPING SETS',
    code: String.raw`-- 부서별 합계와 직무별 합계만 각각 조회 (전체 합계 없음)
SELECT DEPTNO, JOB, SUM(SAL)
FROM EMP
GROUP BY (가)(DEPTNO, JOB);`,
    answers: ['GROUPING SETS'],
    explain: 'GROUPING SETS는 괄호 안에 나열한 기준별 집계를 따로 구해 합쳐 줘요. 인수 순서는 결과에 영향을 주지 않아요.',
  }),
  blank({
    id: 'qs-blank-pivot', topic: '그룹 함수 · PIVOT',
    code: String.raw`-- 분기(QTR) 값을 열로 바꿔 지역별 분기 매출을 한 행으로 표시
SELECT *
FROM (SELECT REGION, QTR, AMT FROM SALES)
(가) (SUM(AMT) FOR QTR IN (1 AS Q1, 2 AS Q2, 3 AS Q3));`,
    answers: ['PIVOT'],
    explain: 'PIVOT은 행 값을 열로 바꾸고, 반대로 열을 행으로 바꾸는 것은 UNPIVOT이에요.',
  }),
  blank({
    id: 'qs-blank-listagg-within', topic: '그룹 함수 · LISTAGG',
    code: String.raw`-- 부서별 사원 이름을 쉼표로 이어 붙여 한 줄로 표시
SELECT DEPTNO, LISTAGG(ENAME, ',') (가) GROUP (ORDER BY ENAME)
FROM EMP
GROUP BY DEPTNO;`,
    answers: ['WITHIN'],
    explain: 'LISTAGG는 그룹 안의 값을 구분자로 이어 붙이는 함수이고, 이어 붙일 순서는 WITHIN GROUP (ORDER BY ...)로 지정해요.',
  }),
  // 조인
  blank({
    id: 'qs-blank-natural', topic: '조인 · NATURAL JOIN',
    code: String.raw`-- 두 테이블에서 이름이 같은 컬럼(DEPTNO)으로 자동 등가 조인 (ON 절 없음)
SELECT ENAME, DNAME
FROM EMP (가) JOIN DEPT;`,
    answers: ['NATURAL'],
    explain: 'NATURAL JOIN은 이름이 같은 모든 컬럼으로 등가 조인해요. 이 공통 컬럼에는 테이블 별칭(접두사)을 붙일 수 없어요.',
  }),
  blank({
    id: 'qs-blank-using', topic: '조인 · USING',
    code: String.raw`-- 이름이 같은 컬럼 중 DEPTNO만 지정해서 등가 조인
SELECT ENAME, DNAME
FROM EMP JOIN DEPT (가) (DEPTNO);`,
    answers: ['USING'],
    explain: 'USING (컬럼)은 같은 이름의 컬럼 중 조인에 쓸 것만 골라 지정해요. NATURAL JOIN처럼 USING 컬럼에도 별칭을 붙이지 않아요.',
  }),
  blank({
    id: 'qs-blank-full-outer', topic: '조인 · FULL OUTER JOIN',
    code: String.raw`-- 짝이 없는 사원과 짝이 없는 부서를 모두 결과에 포함
SELECT E.ENAME, D.DNAME
FROM EMP E (가) OUTER JOIN DEPT D
  ON E.DEPTNO = D.DEPTNO;`,
    answers: ['FULL'],
    explain: 'FULL OUTER JOIN은 LEFT와 RIGHT OUTER JOIN 결과를 합친 것(중복 제외)과 같아요.',
  }),
  blank({
    id: 'qs-blank-oracle-plus', topic: '조인 · 오라클 외부 조인 기호',
    code: String.raw`-- 오라클 전용 문법으로 DEPT의 모든 행을 남기는 외부 조인
SELECT E.ENAME, D.DNAME
FROM EMP E, DEPT D
WHERE E.DEPTNO (가) = D.DEPTNO;`,
    answers: ['(+)'],
    explain: '오라클 외부 조인 기호 (+)는 데이터가 모자라 NULL로 채워질 쪽 컬럼에 붙여요. 여기서는 EMP 쪽이 비어도 DEPT 행이 남아요.',
  }),
  // 서브쿼리
  blank({
    id: 'qs-blank-exists', topic: '서브쿼리 · EXISTS',
    code: String.raw`-- 사원이 한 명이라도 있는 부서만 조회
SELECT DNAME
FROM DEPT D
WHERE (가) (SELECT 1 FROM EMP E WHERE E.DEPTNO = D.DEPTNO);`,
    answers: ['EXISTS'],
    explain: 'EXISTS는 서브쿼리 결과 행이 하나라도 있으면 참이에요. 조건을 만족하는 행을 찾으면 바로 멈춰서 효율적이에요.',
  }),
  blank({
    id: 'qs-blank-all', topic: '서브쿼리 · ALL',
    code: String.raw`-- 20번 부서의 모든 사원보다 급여가 많은 사원
SELECT ENAME
FROM EMP
WHERE SAL > (가) (SELECT SAL FROM EMP WHERE DEPTNO = 20);`,
    answers: ['ALL'],
    explain: '> ALL은 서브쿼리의 최댓값보다 큰 것과 같아요. 서브쿼리 결과가 비어 있으면 항상 참이 된다는 점도 기억하세요.',
  }),
  blank({
    id: 'qs-blank-any', topic: '서브쿼리 · ANY',
    code: String.raw`-- 20번 부서 사원 중 누구 한 명보다라도 급여가 많은 사원
SELECT ENAME
FROM EMP
WHERE SAL > (가) (SELECT SAL FROM EMP WHERE DEPTNO = 20);`,
    answers: ['ANY', 'SOME'],
    explain: '> ANY(= SOME)는 서브쿼리 값 중 하나보다만 크면 참이라 최솟값보다 큰 것과 같아요.',
  }),
  blank({
    id: 'qs-blank-with', topic: '서브쿼리 · WITH 절',
    code: String.raw`-- 부서별 합계를 이름 붙인 임시 결과로 정의해 재사용
(가) DEPT_SUM AS (
  SELECT DEPTNO, SUM(SAL) AS S FROM EMP GROUP BY DEPTNO
)
SELECT * FROM DEPT_SUM WHERE S >= 500;`,
    answers: ['WITH'],
    explain: 'WITH 절(공통 테이블 표현식)은 서브쿼리에 이름을 붙여 본문에서 테이블처럼 여러 번 쓸 수 있게 해 줘요.',
  }),
  // 윈도우 함수
  blank({
    id: 'qs-blank-dense-rank', topic: '윈도우 함수 · DENSE_RANK', prompt: FUNC,
    code: String.raw`-- 급여 500, 400, 400, 300 → 순위 1, 2, 2, 3 (동점 뒤 순위를 건너뛰지 않음)
SELECT ENAME, (가)() OVER (ORDER BY SAL DESC)
FROM EMP;`,
    answers: ['DENSE_RANK'],
    explain: 'RANK는 1, 2, 2, 4처럼 건너뛰고, DENSE_RANK는 1, 2, 2, 3처럼 연속으로 매겨요.',
  }),
  blank({
    id: 'qs-blank-row-number', topic: '윈도우 함수 · ROW_NUMBER', prompt: FUNC,
    code: String.raw`-- 급여 500, 400, 400, 300 → 1, 2, 3, 4 (동점이어도 서로 다른 번호)
SELECT ENAME, (가)() OVER (ORDER BY SAL DESC)
FROM EMP;`,
    answers: ['ROW_NUMBER'],
    explain: 'ROW_NUMBER는 동점과 상관없이 1부터 고유한 번호를 붙여요. 동점끼리의 순서는 정렬 기준을 더 주지 않으면 보장되지 않아요.',
  }),
  blank({
    id: 'qs-blank-partition', topic: '윈도우 함수 · PARTITION BY',
    code: String.raw`-- 부서마다 따로 급여 순위를 매김
SELECT DEPTNO, ENAME,
       RANK() OVER ((가) BY DEPTNO ORDER BY SAL DESC)
FROM EMP;`,
    answers: ['PARTITION'],
    explain: 'PARTITION BY는 윈도우 함수의 계산 그룹을 나눠요. GROUP BY와 달리 행 수가 줄어들지 않아요.',
  }),
  blank({
    id: 'qs-blank-unbounded-following', topic: '윈도우 함수 · 윈도우 범위',
    code: String.raw`-- 부서 안에서 급여가 가장 높은 값을 모든 행에 표시
SELECT ENAME, SAL,
       LAST_VALUE(SAL) OVER (PARTITION BY DEPTNO ORDER BY SAL
                             ROWS BETWEEN UNBOUNDED PRECEDING
                                      AND UNBOUNDED (가))
FROM EMP;`,
    answers: ['FOLLOWING'],
    explain: '기본 범위는 현재 행까지라 LAST_VALUE가 현재 행 값이 돼요. 끝까지 보려면 UNBOUNDED FOLLOWING으로 범위를 넓혀야 해요.',
  }),
  blank({
    id: 'qs-blank-lag', topic: '윈도우 함수 · LAG', prompt: FUNC,
    code: String.raw`-- 분기 순으로 바로 이전 분기의 매출을 함께 표시
SELECT REGION, QTR, AMT,
       (가)(AMT) OVER (PARTITION BY REGION ORDER BY QTR) AS PREV_AMT
FROM SALES;`,
    answers: ['LAG'],
    explain: 'LAG는 이전 행, LEAD는 다음 행의 값을 가져와요. 두 번째 인수로 몇 행 떨어진 값인지 정할 수 있어요.',
  }),
  // 계층·Top-N
  blank({
    id: 'qs-blank-rownum', topic: '계층·Top-N · ROWNUM',
    code: String.raw`-- 급여 상위 3명 (오라클의 의사 컬럼 사용)
SELECT *
FROM (SELECT ENAME, SAL FROM EMP ORDER BY SAL DESC NULLS LAST)
WHERE (가) <= 3;`,
    answers: ['ROWNUM'],
    explain: 'ROWNUM은 조회되는 행에 붙는 순번 의사 컬럼이에요. ORDER BY보다 먼저 붙기 때문에 정렬은 인라인 뷰 안에서 먼저 해야 해요.',
  }),
  blank({
    id: 'qs-blank-with-ties', topic: '계층·Top-N · FETCH FIRST',
    code: String.raw`-- 급여 상위 3명, 3등과 급여가 같은 사원도 모두 포함
SELECT ENAME, SAL
FROM EMP
ORDER BY SAL DESC
FETCH FIRST 3 ROWS (가);`,
    answers: ['WITH TIES'],
    explain: 'FETCH FIRST n ROWS ONLY는 정확히 n행, WITH TIES는 마지막 행과 정렬 값이 같은 행까지 포함해요.',
  }),
  blank({
    id: 'qs-blank-start-with', topic: '계층·Top-N · START WITH',
    code: String.raw`-- 관리자가 없는 사원을 루트로 계층 전개
SELECT LEVEL, ENAME
FROM EMP
(가) MGR IS NULL
CONNECT BY PRIOR EMPNO = MGR;`,
    answers: ['START WITH'],
    explain: 'START WITH는 계층 전개를 시작할 루트 행의 조건이에요.',
  }),
  blank({
    id: 'qs-blank-prior', topic: '계층·Top-N · PRIOR',
    code: String.raw`-- 관리자 → 부하 방향(순방향)으로 전개
SELECT LEVEL, ENAME
FROM EMP
START WITH MGR IS NULL
CONNECT BY (가) EMPNO = MGR;`,
    answers: ['PRIOR'],
    explain: 'PRIOR가 붙은 쪽이 이미 읽은 부모 행이에요. PRIOR 자식 = 부모 형태(PRIOR EMPNO = MGR)면 위에서 아래로, PRIOR MGR = EMPNO면 아래에서 위로 전개해요.',
  }),
  blank({
    id: 'qs-blank-siblings', topic: '계층·Top-N · ORDER SIBLINGS BY',
    code: String.raw`-- 계층 구조를 유지한 채 같은 관리자 아래 사원끼리만 이름순 정렬
SELECT LEVEL, ENAME
FROM EMP
START WITH MGR IS NULL
CONNECT BY PRIOR EMPNO = MGR
ORDER (가) BY ENAME;`,
    answers: ['SIBLINGS'],
    explain: '일반 ORDER BY는 계층 순서를 깨뜨려요. ORDER SIBLINGS BY는 형제 노드끼리만 정렬해서 트리 모양을 유지해요.',
  }),
  blank({
    id: 'qs-blank-nocycle', topic: '계층·Top-N · NOCYCLE',
    code: String.raw`-- 데이터에 순환(A의 관리자가 B, B의 관리자가 A)이 있어도 오류 없이 전개
SELECT LEVEL, ENAME, CONNECT_BY_ISCYCLE
FROM EMP
START WITH EMPNO = 101
CONNECT BY (가) PRIOR EMPNO = MGR;`,
    answers: ['NOCYCLE'],
    explain: 'NOCYCLE을 쓰면 순환이 생기는 지점에서 전개를 멈추고, 그 행은 CONNECT_BY_ISCYCLE이 1로 표시돼요.',
  }),
  // DML·TCL
  blank({
    id: 'qs-blank-merge-matched', topic: 'DML·TCL · MERGE',
    code: String.raw`MERGE INTO TGT T
USING SRC S
   ON (T.ID = S.ID)
WHEN (가) THEN
  UPDATE SET T.VAL = S.VAL
WHEN NOT (가) THEN
  INSERT (ID, VAL) VALUES (S.ID, S.VAL);`,
    answers: ['MATCHED'],
    explain: 'MERGE는 ON 조건이 맞으면 WHEN MATCHED(주로 UPDATE), 맞지 않으면 WHEN NOT MATCHED(주로 INSERT)를 실행해요.',
  }),
  blank({
    id: 'qs-blank-truncate', topic: 'DML·TCL · TRUNCATE',
    code: String.raw`-- 테이블 구조는 남기고 모든 행을 삭제, 저장 공간도 해제 (DDL이라 롤백 불가)
(가) TABLE EMP;`,
    answers: ['TRUNCATE'],
    explain: 'DELETE는 DML이라 롤백할 수 있고, TRUNCATE는 DDL이라 자동 커밋돼요. DROP은 구조까지 삭제해요.',
  }),
  blank({
    id: 'qs-blank-savepoint', topic: 'DML·TCL · SAVEPOINT',
    code: String.raw`UPDATE EMP SET SAL = SAL * 2 WHERE DEPTNO = 10;
(가) SP1;
DELETE FROM EMP WHERE DEPTNO = 20;
ROLLBACK TO SP1;  -- DELETE만 취소`,
    answers: ['SAVEPOINT'],
    explain: 'SAVEPOINT로 트랜잭션 중간 저장점을 만들고 ROLLBACK TO로 그 지점까지만 되돌려요.',
  }),
  blank({
    id: 'qs-blank-set-null', topic: 'DML·TCL · 참조 동작',
    code: String.raw`-- 부모(DEPT) 행이 삭제되면 자식(EMP)의 DEPTNO를 NULL로 바꿈
CREATE TABLE EMP (
  EMPNO  NUMBER PRIMARY KEY,
  DEPTNO NUMBER REFERENCES DEPT(DEPTNO) ON DELETE (가)
);`,
    answers: ['SET NULL'],
    explain: 'ON DELETE CASCADE는 자식도 함께 삭제하고, ON DELETE SET NULL은 자식의 외래키 값을 NULL로 바꿔요.',
  }),
  blank({
    id: 'qs-blank-revoke', topic: 'DML·TCL · DCL',
    code: String.raw`GRANT SELECT, UPDATE ON EMP TO USER1;
-- USER1에게서 UPDATE 권한만 회수
(가) UPDATE ON EMP FROM USER1;`,
    answers: ['REVOKE'],
    explain: '권한 부여는 GRANT ... TO, 회수는 REVOKE ... FROM이에요. 둘 다 DCL이에요.',
  }),
];

export const SQLD_SQL = [...basic, ...func, ...group, ...join, ...sub, ...win, ...hier, ...dml, ...blanks];
