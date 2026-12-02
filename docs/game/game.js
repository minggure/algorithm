import { createStage } from "./scene.js";

const OWNER = "minggure";
const REPO = "algorithm";
const PROJECT = OWNER + "/" + REPO;
const GITHUB = "https://github.com/" + PROJECT;
const RAW = "https://raw.githubusercontent.com/" + PROJECT + "/main/";
const API = "https://api.github.com";
const PLAYERS = [
  { login: "minggure", name: "민규" },
  { login: "ehdduddl", name: "동영" },
];
const byId = (id) => document.getElementById(id);
const stage = createStage(byId("canvas"));
const dialog = byId("save");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let live;
let rehearsal;
let rooms;
let credential;
let pending;
let pendingSince = 0;
let animating = false;
let refreshing = false;
let sound = false;
let audio;

function state() {
  return rehearsal ?? live;
}

function notify(message = "") {
  byId("notice").textContent = message;
}

function soundEffect(transition = false) {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const notes = transition ? [196, 293.66, 392, 523.25] : [261.63, 329.63, 392];
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.085;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.15);
    });
  } catch {
    sound = false;
    byId("audio").textContent = "소리 끔";
    byId("audio").setAttribute("aria-pressed", "false");
  }
}

function available(current, choice) {
  return !pending && !animating && current.credits[current.active] > 0
    && current.signal >= choice.signal;
}

function drawHud() {
  const current = state();
  if (!current) return;
  const player = PLAYERS[current.active];
  current.credits.forEach((count, index) => {
    byId("credit-" + index).textContent = count;
    byId("player-" + index).classList.toggle("current", index === current.active && !current.ending);
  });
  byId("signal").textContent = current.signal;
  const gate = Math.max(0, ...current.choices.map((choice) => choice.signal));
  byId("signal-goal").textContent = gate ? gate + "개로 문 열기" : "공동 풀이";
  byId("mode").textContent = rehearsal ? "연습 모드" : "공동 탐험";
  document.body.classList.toggle("practice-mode", Boolean(rehearsal));
  byId("practice").setAttribute("aria-pressed", String(Boolean(rehearsal)));
  byId("solve-link").hidden = Boolean(rehearsal || current.ending || current.credits[current.active] > 0);
  byId("keys").hidden = !current.choices.some((choice) => available(current, choice));
  byId("choice-title").textContent = current.ending ? "탐험 종료" : "행동 선택";
  byId("turn").textContent = current.ending ? "탈출 완료" : player.name + " 차례";
  byId("step").textContent = current.ending ? "탐험 종료" : current.turn + "번째 행동";
  byId("room-label").textContent = current.title.split(" · ").at(-1);
  byId("scene-status").textContent = rehearsal ? "연습 중" : pending ? "저장 확인 중" : "공동 기록";
  byId("title").textContent = current.ending ?? current.title;
  byId("description").textContent = current.description;

  const hotspots = byId("hotspots");
  const choices = byId("choices");
  hotspots.replaceChildren();
  choices.replaceChildren();
  current.choices.forEach((choice, index) => {
    const letter = index === 0 ? "A" : "B";
    const locked = choice.signal > current.signal;
    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "hotspot";
    hotspot.style.setProperty("--x", index === 0 ? "24%" : "77%");
    hotspot.textContent = locked ? "×" : letter;
    hotspot.setAttribute("aria-label", choice.label);
    hotspot.disabled = !available(current, choice);
    hotspot.addEventListener("click", () => void choose(choice, index));
    hotspots.append(hotspot);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.disabled = hotspot.disabled;
    button.setAttribute("aria-keyshortcuts", letter);
    const marker = document.createElement("b");
    marker.textContent = locked ? "×" : letter;
    const text = document.createElement("span");
    text.className = "choice-text";
    text.textContent = choice.label;
    if (locked) {
      const requirement = document.createElement("small");
      requirement.textContent = "동기화 신호 " + choice.signal + "개 필요";
      text.append(requirement);
    }
    button.append(marker, text);
    button.addEventListener("click", () => void choose(choice, index));
    choices.append(button);
  });

  const history = byId("history");
  history.replaceChildren();
  for (const entry of [...current.history].reverse()) {
    const line = document.createElement("li");
    line.textContent = PLAYERS[entry.player].name + " · " + entry.text;
    if (entry.ref) {
      const commit = document.createElement("a");
      const issue = /^\d+$/.test(entry.ref);
      commit.href = GITHUB + (issue ? "/issues/" : "/commit/") + entry.ref;
      commit.textContent = issue ? " #" + entry.ref : " " + entry.ref.slice(0, 7);
      line.append(commit);
    }
    history.append(line);
  }
  if (!current.history.length) {
    const line = document.createElement("li");
    line.textContent = "첫 선택을 기다리는 중이에요.";
    history.append(line);
  }
  byId("connect").textContent = credential ? "@" + credential.login + " 연결됨" : "GitHub 연결";
}

function idleMessage() {
  const current = state();
  if (!current) return;
  if (current.ending) {
    notify("");
  } else if (current.credits[current.active] === 0) {
    notify(PLAYERS[current.active].name + "의 행동권이 0개예요. 오늘이나 지난 문제를 하나 풀면 움직일 수 있어요.");
  } else if (current.choices.every((choice) => choice.signal > current.signal)) {
    notify("같은 문제를 함께 풀어 동기화 신호를 모아야 문을 열 수 있어요.");
  } else {
    notify("");
  }
}

function flash() {
  const layer = byId("flash");
  layer.classList.remove("go");
  void layer.offsetWidth;
  layer.classList.add("go");
}

function present(next, previous) {
  if (!previous || next.room !== previous.room) {
    flash();
    stage.enter(next.art, next.active);
    if (previous) soundEffect(true);
  } else {
    stage.setPlayer(next.active);
  }
  drawHud();
}

async function refresh() {
  if (refreshing) return;
  refreshing = true;
  byId("sync").disabled = true;
  byId("sync").setAttribute("aria-busy", "true");
  try {
    const response = await fetch(RAW + "game/state.json?t=" + Math.floor(Date.now() / 6000), { cache: "no-store" });
    if (!response.ok) throw new Error("진행 상황을 가져오지 못했어요.");
    const next = await response.json();
    if (!Array.isArray(next.choices) || !Array.isArray(next.credits) || !Array.isArray(next.history)) {
      throw new Error("진행 데이터의 형식이 올바르지 않아요.");
    }
    const previous = live;
    live = next;
    if (rehearsal) return;
    // Keep keyboard focus on a selected control while the same state is polled.
    const changed = !previous || JSON.stringify(previous) !== JSON.stringify(next);
    if (changed) present(next, previous);
    if (pending) {
      const receipt = next.history.find((entry) => entry.ref === pending);
      if (receipt || next.turn !== previous?.turn) {
        pending = null;
        drawHud();
        if (receipt) notify(receipt.text);
        else idleMessage();
      } else if (Date.now() - pendingSince > 90000 && pending !== "sending") {
        const link = GITHUB + "/commit/" + pending;
        pending = null;
        drawHud();
        notify("선택은 저장됐지만 자동화 확인이 늦어지고 있어요. 잠시 후 다시 새로고침하세요.");
        const statusLink = document.createElement("a");
        statusLink.href = link;
        statusLink.textContent = " 저장한 커밋";
        byId("notice").append(statusLink);
      }
    } else if (changed && !dialog.open && !animating) {
      idleMessage();
    }
  } catch (error) {
    if (!rehearsal && !live) {
      byId("title").textContent = "진행 상황에 연결하지 못했어요";
      byId("scene-status").textContent = "연결 실패";
      notify("새로고침하거나 장면 연습을 열어볼 수 있어요.");
    }
    console.warn(error.message);
  } finally {
    refreshing = false;
    byId("sync").disabled = false;
    byId("sync").removeAttribute("aria-busy");
  }
}

function newMove(current, choice) {
  const login = PLAYERS[current.active].login;
  const nonce = crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  const filename = current.turn + "-" + choice.id + "-" + nonce + ".txt";
  return { login, filename, path: "game/turns/" + login + "/" + filename,
    title: "game: turn " + current.turn + " " + choice.id, choice, turn: current.turn };
}

async function choose(choice, index) {
  const current = state();
  if (!current || !available(current, choice)) return;
  animating = true;
  stage.move(index);
  soundEffect();
  drawHud();
  await delay(reduceMotion.matches ? 0 : 580);
  animating = false;
  drawHud();
  if (state() !== current && (state()?.turn !== current.turn || state()?.room !== current.room)) {
    idleMessage();
    return;
  }

  if (rehearsal) {
    advancePractice(choice);
    return;
  }
  const move = newMove(current, choice);
  if (credential?.login === move.login) {
    await saveMove(move);
  } else {
    openSave(move);
  }
}

function openSave(move) {
  byId("editor-options").hidden = !move;
  byId("save-title").textContent = move ? "선택을 공동 탐험에 저장" : "GitHub 연결";
  byId("save-choice").textContent = move?.choice.label ?? "";
  byId("auth-status").textContent = "";
  byId("token").value = "";
  byId("token-options").open = !move;
  if (move) {
    byId("filename").textContent = move.filename;
    byId("editor-hint").textContent = "파일 이름이 비어 있으면 아래 이름을 넣고, 본문에는 아무 글자나 입력하세요.";
    const params = new URLSearchParams({ filename: move.filename, value: move.title + "\n",
      message: move.title });
    byId("editor").href = GITHUB + "/new/main/game/turns/" + move.login + "?" + params;
  }
  dialog.showModal();
  dialog.move = move;
}

async function saveMove(move) {
  if (!credential || credential.login !== move.login || live?.turn !== move.turn) {
    notify("차례가 바뀌었어요. 진행 상황을 다시 확인하세요.");
    return;
  }
  pending = "sending";
  pendingSince = Date.now();
  drawHud();
  notify("GitHub에 선택을 저장하는 중이에요.");
  try {
    const response = await fetch(API + "/repos/" + PROJECT + "/contents/" + move.path, {
      method: "PUT",
      signal: AbortSignal.timeout(20000),
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + credential.token,
        "Content-Type": "application/json" },
      body: JSON.stringify({ message: move.title, branch: "main", content: btoa(move.title + "\n") }),
    });
    if (!response.ok) throw new Error("GitHub가 저장을 거부했어요 (" + response.status + "). 저장소 쓰기 권한을 확인하거나 GitHub에서 커밋할 수 있어요.");
    const result = await response.json();
    if (!/^[a-f0-9]{40}$/.test(result.commit?.sha ?? "")) throw new Error("저장 결과를 확인하지 못했어요.");
    pending = result.commit.sha;
    notify("선택을 저장했어요. 자동화가 확인하면 다음 장면이 열려요.");
    void refresh();
  } catch (error) {
    pending = null;
    drawHud();
    openSave(move);
    byId("auth-status").textContent = error.message;
  }
}

byId("authorize").addEventListener("click", async () => {
  const token = byId("token").value.trim();
  byId("token").value = "";
  if (!token) return;
  const button = byId("authorize");
  button.disabled = true;
  const move = dialog.move;
  try {
    const response = await fetch(API + "/user", { headers: { Authorization: "Bearer " + token } });
    if (!response.ok) throw new Error("GitHub 계정을 확인할 수 없어요.");
    const { login } = await response.json();
    if (!PLAYERS.some((player) => player.login === login)) throw new Error("민규 또는 동영의 계정으로 연결할 수 있어요.");
    if (move && move.login !== login) throw new Error("지금은 상대방 차례예요.");
    credential = { login, token };
    dialog.close();
    drawHud();
    if (move) await saveMove(move);
    else notify("@" + login + "으로 연결됐어요.");
  } catch (error) {
    byId("auth-status").textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

async function practice() {
  if (rehearsal) {
    rehearsal = null;
    byId("practice").textContent = "장면 연습";
    if (live) present(live, null);
    idleMessage();
    void refresh();
    return;
  }
  try {
    const response = await fetch(RAW + "game/rooms.tsv");
    if (!response.ok) throw new Error("연습 장면을 불러오지 못했어요.");
    rooms = new Map();
    for (const line of (await response.text()).trim().split(/\r?\n/)) {
      const parts = line.split("|");
      if (parts.length === 4) {
        const [id, title, description, art] = parts;
        rooms.set(id, { room: id, title, description, art, choices: [] });
      } else if (parts.length === 7) {
        const [room, id, label, next, item, signal, text] = parts;
        rooms.get(room).choices.push({ id, label, next, item, signal: Number(signal), text });
      }
    }
    rehearsal = { ...rooms.get("airlock"), turn: 1, active: 0,
      credits: [4, 4], signal: 3, history: [], ending: null };
    byId("practice").textContent = "공동 탐험으로";
    present(rehearsal, live);
    notify("연습 모드예요. 이곳에서 움직여도 두 사람의 공동 기록에는 반영되지 않아요.");
  } catch (error) {
    notify(error.message);
  }
}

function advancePractice(choice) {
  const previous = rehearsal;
  const history = [...rehearsal.history, { player: rehearsal.active, text: choice.text, accepted: true }];
  const credits = [...rehearsal.credits];
  credits[rehearsal.active]--;
  const next = rooms.get(choice.next);
  rehearsal = { ...next, turn: rehearsal.turn + 1, active: 1 - rehearsal.active,
    credits, signal: rehearsal.signal, history,
    ending: next.room === "finish" ? "연습 탈출 완료" : null };
  present(rehearsal, previous);
  notify(choice.text);
}

byId("audio").addEventListener("click", (event) => {
  sound = !sound;
  event.currentTarget.textContent = sound ? "소리 켬" : "소리 끔";
  event.currentTarget.setAttribute("aria-pressed", String(sound));
  soundEffect();
});
byId("practice").addEventListener("click", () => void practice());
byId("sync").addEventListener("click", () => void refresh());
byId("connect").addEventListener("click", () => openSave(null));
byId("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("filename").textContent);
    byId("auth-status").textContent = "파일 이름을 복사했어요.";
  } catch {
    byId("auth-status").textContent = "위 파일 이름을 직접 복사하세요.";
  }
});
byId("editor").addEventListener("click", () => {
  dialog.close();
  notify("GitHub에서 커밋하면 이 화면과 README가 갱신돼요.");
});
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.repeat || event.isComposing || dialog.open
      || event.altKey || event.ctrlKey || event.metaKey
      || !event.target.closest?.(".game")) return;
  const index = ["KeyA", "KeyB"].indexOf(event.code);
  const current = state();
  const choice = current?.choices[index];
  if (!choice || !available(current, choice)) return;
  event.preventDefault();
  void choose(choice, index);
});
window.addEventListener("focus", () => void refresh());
window.setInterval(() => { if (!document.hidden) void refresh(); }, 12000);
void refresh();
