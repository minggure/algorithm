// 답 채점. 출력·숫자 문제는 정확히, 용어 문제는 핵심 키워드가 맞으면 정답으로 봐요.

// 공백·대소문자·문장부호 차이는 언제나 정답으로 인정해요.
export function normalizeAnswer(text) {
  return String(text).normalize('NFKC').toLowerCase().replace(/[\s'".,;:!?|()[\]{}<>`·]/g, '');
}

const words = text => new Set(text.split(' '));
// 정답 끝에 있으면 빼고 써도 되는 말: "전송 계층" → "전송"
const DROPPABLE = words('계층 결합도 응집도 패턴 기법 방식 공격 어택 알고리즘 테스트 검사 영역 상태 현상 문제 원칙 이론 정리 모델 모형 다이어그램 커버리지 프로토콜 무결성 스키마 이상 분석 인덱스 락 잠금 예외 로딩 정렬 제어 대기 지역성 단편화 주입 객체 메모리 태그 메서드 메소드 '
  + 'layer coupling cohesion pattern attack algorithm test testing area scope problem principle theorem model diagram coverage protocol integrity schema anomaly analysis index lock locking exception loading injection wait locality fragmentation object memory tag method');
// 정답에 덧붙여 써도 뜻이 안 바뀌는 말: "힙이요", "옵저버 패턴입니다"
const FILLERS = ['정답은', '답은', '입니다', '이에요', '예요', '이요', '요', '임', '패턴', '기법', '방식', '방법', '알고리즘', '영역', '상태', '현상', '문제', '원칙', '이론', '용어', 'pattern', 'algorithm', 'problem', 'principle'];

// 용어 채점에서는 하이픈·밑줄·슬래시도 무시해요: "3-way" = "3way"
const term = text => normalizeAnswer(text).replace(/[-_/~]/g, '');

function acceptedTerms(question) {
  const accepted = new Set();
  for (const answer of question.answers) {
    accepted.add(term(answer));
    const parts = answer.trim().split(/\s+/);
    if (parts.length > 1 && DROPPABLE.has(parts.at(-1).toLowerCase())) accepted.add(term(parts.slice(0, -1).join(' ')));
  }
  // 숫자나 알파벳 한 글자는 다른 말에 우연히 섞이기 쉬워서 정확히 같을 때만 인정해요.
  return [...accepted].filter(item => item && !/^([a-z]|\d+)$/.test(item));
}

// 답 전체가 정답 표현과 군더더기 말로만 이루어졌는지 봐요: "힙(heap) 영역" → 힙 + heap + 영역
// 모르는 말이 하나라도 남으면 오답이라 "비동기"가 "동기"로 통과하지 않아요.
function madeOf(given, accepted) {
  const reached = Array(given.length + 1).fill(0); // 0: 못 감, 1: 군더더기만, 2: 정답 포함
  reached[0] = 1;
  for (let i = 0; i < given.length; i++) {
    if (!reached[i]) continue;
    for (const item of accepted) if (given.startsWith(item, i)) reached[i + item.length] = 2;
    for (const item of FILLERS) if (given.startsWith(item, i)) reached[i + item.length] = Math.max(reached[i + item.length], reached[i]);
  }
  return reached[given.length] === 2;
}

function oneEditApart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

// 긴 용어의 자모 하나 차이(오타·외래어 표기)만 봐줘요: "핸드쉐이크" = "핸드셰이크"
// 숫자는 뜻이 달라지니까(2정규형/3정규형) 똑같아야 해요.
const digits = text => text.replace(/\D/g, '');
function isTypo(given, accepted) {
  const typed = given.normalize('NFD');
  if (typed.length < 8) return false;
  return accepted.some(item => digits(item) === digits(given) && item.normalize('NFD').length >= 8 && oneEditApart(typed, item.normalize('NFD')));
}

const isStrict = question => question.strict ?? question.type !== 'theory';

// 출력 문제는 값 사이 구분과 소수점을 살려서 비교해요: "1 0" ≠ "10", "0.6" ≠ "6"
// 쉼표·세미콜론은 공백처럼, 괄호 옆 공백과 끝 문장부호는 무시해요: "[20,40]" = "[20, 40]"
export function strictAnswer(text) {
  return String(text).normalize('NFKC').toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[,;|]/g, ' ')
    .replace(/\s*([()[\]{}<>])\s*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
    .trim();
}

// isOtherAnswer: 오타처럼 보여도 다른 문제의 정답이면(스니핑/스누핑) 오답으로 봐요.
export function isCorrect(question, answer, isOtherAnswer = () => false) {
  const exact = normalizeAnswer(answer);
  if (!exact) return false;
  if (isStrict(question)) {
    const given = strictAnswer(answer);
    return question.answers.some(candidate => strictAnswer(candidate) === given);
  }
  if (question.answers.some(candidate => normalizeAnswer(candidate) === exact)) return true;
  // 숫자 답은 숫자가 같아야 해요. 뒤에 붙인 단위나 설명은 괜찮아요: "301 Moved Permanently"
  if (/^\d+$/.test(question.answers[0])) return String(answer).trim().match(/^(\d+)(?![.,]\d)\D*$/)?.[1] === question.answers[0];
  if (/^[\d\s.]+$/.test(question.answers[0])) return false;
  const given = term(answer);
  if (!given) return false;
  const accepted = acceptedTerms(question);
  return madeOf(given, accepted) || (isTypo(given, accepted) && !isOtherAnswer(given));
}

export function answerIndex(questions) {
  const all = new Set(questions.flatMap(question => question.answers.map(term)));
  return given => all.has(given);
}
