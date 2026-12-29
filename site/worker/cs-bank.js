// CS 면접 문제 은행. 실제 면접에서 자주 나오는 주제로 새로 작성한 문제예요.
import { CS_JAVA } from './cs-bank-java.js';
import { CS_SYSTEM } from './cs-bank-system.js';
import { CS_WEB } from './cs-bank-web.js';

// 코드·출력 문제는 고정폭 글꼴로, 나머지는 설명 글로 보여줘요.
const typeOf = question => (/코드|출력|실행|SQL/.test(question.prompt) ? 'code' : 'theory');

// 실행 결과를 묻는 문제만 글자까지 정확히 채점하고, 용어 문제는 핵심어만 맞으면 돼요.
const isOutput = question => /출력|실행 결과/.test(question.prompt);

// 같은 분야가 몰리지 않게, 분야(Java, Spring, Network …)마다 문제를 전체 주기에 고르게 퍼뜨려요.
export function spreadByArea(questions) {
  const groups = new Map();
  for (const question of questions) {
    const area = question.topic.split(' · ')[0];
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(question);
  }
  const slots = [];
  [...groups.values()].forEach((group, order) => group.forEach((question, index) => {
    slots.push({ question, at: (index + 0.5) / group.length, order });
  }));
  return slots.sort((a, b) => a.at - b.at || a.order - b.order).map(slot => slot.question);
}

// 날짜별 문제는 이 순서로 정해져요. 기존 파일에 문제를 넣으면 spreadByArea 결과 전체가 바뀌니까,
// 새 문제는 따로 모아서 [...spreadByArea(기존), ...spreadByArea(새 문제)]처럼 맨 뒤에 붙여 주세요.
export const CS_QUESTIONS = spreadByArea([...CS_JAVA, ...CS_WEB, ...CS_SYSTEM])
  .map(question => ({ ...question, type: typeOf(question), strict: isOutput(question) }));
