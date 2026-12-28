// 정답을 바로 알려주지 않는 두 단계 힌트예요: 1단계는 답의 모양, 2단계는 초성(첫 글자).
const CHOSUNG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const HANGUL = /[가-힣]/;
const LETTER = /[a-z]/i;
const DIGIT = /\d/;

const chosung = char => CHOSUNG[Math.floor((char.charCodeAt(0) - 0xac00) / 588)];

// 가린 글자는 ○로 보여줘요. 채점에서 지워지는 기호(_ - ·)를 쓰면 힌트 자체가 정답이 될 수 있어서예요.
const HIDDEN = '○';

// 한글은 초성으로, 영문·숫자는 덩어리(Stop-The-World의 Stop, The, World)마다 첫 글자만 남겨요.
// 한 글자짜리 덩어리는 통째로 가리고, 숫자는 한글 용어 안에 있을 때(제1정규형)만 보여줘요.
function maskWord(word, keepDigits) {
  return word.replace(/[a-z0-9]+|[가-힣]/gi, run => {
    if (HANGUL.test(run)) return chosung(run);
    if (keepDigits && /^\d+$/.test(run)) return run;
    return run.length > 1 ? run[0] + HIDDEN.repeat(run.length - 1) : HIDDEN;
  });
}

function shapeOf(answer, output) {
  const words = answer.split(/\s+/);
  const letters = [...answer.replace(/\s+/g, '')].length;
  if (output) return words.length > 1 ? `값 ${words.length}개를 공백으로 구분해서 써요` : `${letters}글자예요`;
  if (/^\d+$/.test(answer)) return `숫자 ${letters}자리예요`;
  const kinds = [HANGUL.test(answer) && '한글', LETTER.test(answer) && '영문', DIGIT.test(answer) && '숫자'].filter(Boolean).join('·') || '기호';
  return `${kinds} ${words.length > 1 ? `${words.length}단어 · ` : ''}${letters}글자예요`;
}

export function hintFor(question) {
  const answer = question.answers[0].trim();
  const output = question.strict ?? question.type !== 'theory';
  const numeric = /^\d+$/.test(answer);
  // 기호만으로 된 답(오라클 외부 조인 (+) 등)은 괄호만 남기고 나머지 기호를 가려요.
  if (!/[a-z0-9가-힣]/i.test(answer)) {
    return { shape: shapeOf(answer, output), initials: answer.replace(/[^()[\]{}\s]/g, HIDDEN) };
  }
  return {
    shape: shapeOf(answer, output),
    initials: answer.split(/\s+/).map(word => maskWord(word, !output && !numeric && HANGUL.test(word))).join(' '),
  };
}
