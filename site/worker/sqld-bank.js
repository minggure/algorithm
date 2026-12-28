// SQLD(SQL 개발자) 하루 한 문제. 기출 유형을 참고해 새로 작성한 문제예요.
// SQL 실행 결과 문제의 answers[0]은 실제로 실행해서(오라클 전용 문법은 같은 뜻의 SQLite 쿼리로) 확인한 결과예요.
import { spreadByArea } from './cs-bank.js';
import { SQLD_SQL } from './sqld-bank-sql.js';
import { SQLD_THEORY } from './sqld-bank-theory.js';

// 실행 결과 문제는 글자까지 정확히, 빈칸 키워드·용어 문제는 핵심어만 맞으면 정답이에요.
const sql = SQLD_SQL.map(({ check, ...question }) => ({ ...question, type: 'sql', strict: Boolean(question.query) }));
const theory = SQLD_THEORY.map(question => ({ ...question, type: 'theory' }));

// 순서가 바뀌면 날짜별 문제가 바뀌니까, 문제를 추가할 때는 각 파일 끝에 붙여 주세요.
export const SQLD_QUESTIONS = spreadByArea([...theory, ...sql]);
