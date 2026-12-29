// SQLD(SQL 개발자) 하루 한 문제. 기출 유형을 참고해 새로 작성한 문제예요.
// SQL 실행 결과 문제의 answers[0]은 실제로 실행해서(오라클 전용 문법은 같은 뜻의 SQLite 쿼리로) 확인한 결과예요.
import { spreadByArea } from './cs-bank.js';
import { SQLD_SQL } from './sqld-bank-sql.js';
import { SQLD_THEORY } from './sqld-bank-theory.js';

// 실행 결과 문제는 글자까지 정확히, 빈칸 키워드·용어 문제는 핵심어만 맞으면 정답이에요.
const sql = SQLD_SQL.map(({ check, ...question }) => ({ ...question, type: 'sql', strict: Boolean(question.query) }));
const theory = SQLD_THEORY.map(question => ({ ...question, type: 'theory' }));

// 날짜별 문제는 이 배열의 순서로 정해져요. spreadByArea는 분야 안 문제 수에 따라 위치가 정해져서
// 기존 파일에 한 문제만 넣어도 전체 순서가 바뀌어요. 새 문제는 따로 모아서 아래처럼 배열 맨 뒤에 붙여 주세요.
// 예: export const SQLD_QUESTIONS = [...spreadByArea([...theory, ...sql]), ...spreadByArea(LATER)];
export const SQLD_QUESTIONS = spreadByArea([...theory, ...sql]);
