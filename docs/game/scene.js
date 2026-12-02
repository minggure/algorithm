const W = 384;
const H = 216;
const FLOOR = 177;
const palettes = {
  lift: ["#101026","#232240","#39365c","#9265d6","#d2a3ff"],
  bridge: ["#1b131c","#34202b","#583738","#cd6b57","#ffb083"],
  vents: ["#101d25","#152d36","#294754","#4ba29c","#a9f5d5"],
  relay: ["#15152c","#23213c","#383559","#9178dc","#b9b3ff"],
  nursery: ["#102323","#193b37","#2f5350","#46ab81","#acef9b"],
  archive: ["#231b23","#30262e","#59423e","#ba8158","#ffd591"],
  workshop: ["#151c2a","#23313c","#395361","#679eb1","#bce7ee"],
  generator: ["#241c25","#40302d","#604737","#c88742","#ffdc8a"],
  vault: ["#21192a","#33243c","#59406a","#b476d0","#f0bcff"],
  exit: ["#131d31","#25364c","#43556e","#6b9cc6","#cae9ff"],
  finish: ["#171931","#493352","#865272","#f19486","#fee0ab"],
};

const sprite = [
  "...OOOOOO...", "..OOHHHHOO..", ".OHHHHHHHHO.",
  ".OHMMMMMMHO.", ".OHMOMMOMHO.", ".OHMMMMMMHO.",
  ".OHHHHHHHHO.", "..OHHTTHO...", "..OTTHTOO...",
  "...OO.OO....",
];

export function createStage(canvas) {
  const ctx = canvas.getContext("2d");
  const ground = document.createElement("canvas");
  ground.width = W;
  ground.height = H;
  const layer = ground.getContext("2d");
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");
  let scene = "lift";
  let player = 0;
  let start = performance.now();
  let motion = null;
  let current = { x: 192, y: FLOOR };
  let nextFrame = 0;

  function rect(target, color, x, y, w, h) {
    target.fillStyle = color;
    target.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function light(target, x, y, radius, color, strength) {
    const glow = target.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color + strength);
    glow.addColorStop(0.45, color + "38");
    glow.addColorStop(1, color + "00");
    target.fillStyle = glow;
    target.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function lamp(target, x, y, colors) {
    rect(target, "#0b0e1c", x - 11, y - 4, 22, 8);
    rect(target, colors[4], x - 7, y - 2, 14, 3);
    light(target, x, y + 1, 45, colors[3], "87");
  }

  function door(target, x, y, colors, bars = false) {
    rect(target, "#0a0c17", x - 32, y - 64, 64, 64);
    rect(target, colors[2], x - 29, y - 59, 58, 57);
    rect(target, colors[0], x - 24, y - 54, 48, 52);
    for (let index = -18; index <= 18; index += 9) {
      if (bars) rect(target, colors[2], x + index, y - 51, 3, 46);
    }
    rect(target, colors[3], x - 8, y - 49, 16, 2);
    rect(target, "#3b354f", x + 17, y - 24, 6, 12);
    rect(target, colors[4], x + 18, y - 23, 3, 3);
  }

  function consoleProp(target, x, y, colors) {
    rect(target, "#0a0c17", x - 23, y - 29, 49, 30);
    rect(target, colors[2], x - 21, y - 26, 44, 26);
    rect(target, colors[0], x - 16, y - 23, 32, 13);
    rect(target, colors[3], x - 13, y - 20, 25, 7);
    rect(target, colors[4], x - 10, y - 19, 12, 2);
    for (let index = -13; index < 13; index += 7) {
      rect(target, index === 1 ? colors[4] : colors[0], x + index, y - 5, 4, 2);
    }
  }

  function crate(target, x, y, size, colors) {
    rect(target, "#0c101d", x - 2, y - 2, size + 4, size + 3);
    rect(target, colors[2], x, y, size, size);
    rect(target, colors[0], x + 3, y + 3, size - 6, size - 6);
    rect(target, colors[3], x + 4, y + 4, size - 8, 2);
    rect(target, colors[3], x + 4, y + size - 7, 9, 2);
  }

  function slime(target, x, y, colors, step = 0) {
    rect(target, "#0d1721", x - 8, y + 2, 34, 4);
    rect(target, colors[3], x - 4, y - 7 + step, 26, 10 - step);
    rect(target, colors[3], x, y - 12 + step, 18, 6);
    rect(target, colors[4], x + 2, y - 9 + step, 9, 2);
    rect(target, "#111626", x + 2, y - 4, 3, 3);
    rect(target, "#111626", x + 13, y - 4, 3, 3);
  }

  function egg(target, x, y, colors) {
    rect(target, "#110e22", x - 2, y + 2, 20, 4);
    rect(target, "#d5b6ff", x, y - 11, 14, 14);
    rect(target, "#f3dcfa", x + 3, y - 16, 8, 5);
    rect(target, "#f3dcfa", x + 1, y - 8, 4, 6);
    rect(target, colors[4], x + 8, y - 4, 4, 4);
  }

  function backdrop(key) {
    const c = palettes[key];
    const surface = key === "exit" || key === "finish";
    rect(layer, c[0], 0, 0, W, H);
    for (let row = 0; row < 7; row++) {
      rect(layer, row % 2 === 0 ? c[1] : c[0], 0, 39 + row * 19, W, 18);
      for (let column = 0; column < 10; column++) {
        const startX = (column * 43 + (row % 2) * 17) % W;
        rect(layer, c[2], startX, 41 + row * 19, 2, 15);
        rect(layer, c[0], startX + 3, 55 + row * 19, 13, 2);
      }
    }
    if (surface) {
      for (let row = 0; row < 5; row++) {
        rect(layer, row % 2 ? c[2] : c[1], 0, 34 + row * 23, W, 22);
      }
      rect(layer, c[4], 264, 56, 42, 28);
      rect(layer, c[4], 271, 48, 28, 45);
      for (let column = 0; column < 14; column++) {
        const height = 17 + ((column * 17) % 41);
        rect(layer, c[0], column * 31, 153 - height, 21, height);
        rect(layer, c[3], column * 31 + 7, 155 - height, 3, 4);
      }
    } else {
      rect(layer, "#0d0e1c", 0, 24, W, 8);
      rect(layer, c[2], 0, 32, W, 4);
      for (const x of [42, 183, 324]) {
        rect(layer, c[2], x, 35, 3, 109);
        rect(layer, "#0f101e", x + 3, 35, 2, 113);
        lamp(layer, x + 8, 61, c);
      }
    }
    rect(layer, "#0c0e18", 0, 151, W, 65);
    rect(layer, c[2], 0, 151, W, 4);
    for (let row = 0; row < 6; row++) {
      rect(layer, row % 2 ? "#15192a" : "#1b1d30", 0, 155 + row * 11, W, 10);
      for (let column = 0; column < 11; column++) {
        rect(layer, "#101221", column * 39 + row * 7, 156 + row * 11, 2, 9);
      }
    }
    rect(layer, c[3], 0, 177, W, 2);
    rect(layer, c[2], 0, 182, W, 3);
    rect(layer, c[0], 0, 211, W, 5);

    switch (key) {
      case "lift":
        door(layer, 92, 150, c, true); door(layer, 293, 150, c);
        crate(layer, 145, 132, 20, c); egg(layer, 161, 150, c);
        break;
      case "bridge":
        rect(layer, "#060a12", 126, 141, 132, 17);
        for (let x = 125; x < 259; x += 13) rect(layer, c[2], x, 151, 11, 4);
        consoleProp(layer, 93, 149, c); crate(layer, 278, 126, 24, c);
        break;
      case "vents":
        for (let index = 0; index < 5; index++) rect(layer, c[3], 64, 93 + index * 8, 50, 3);
        rect(layer, "#0e1627", 259, 94, 67, 53);
        for (let index = 0; index < 8; index++) {
          rect(layer, index % 2 ? c[2] : c[4], 257 + index * 9, 90, 9, 9);
        }
        consoleProp(layer, 291, 149, c); crate(layer, 148, 131, 17, c); egg(layer, 225, 148, c);
        break;
      case "relay":
        door(layer, 192, 150, c, true); consoleProp(layer, 92, 151, c); consoleProp(layer, 295, 151, c);
        light(layer, 92, 131, 38, "#ac7eff", "b2"); light(layer, 295, 131, 38, "#65eab7", "b2");
        break;
      case "nursery":
        crate(layer, 73, 126, 21, c); egg(layer, 119, 151, c);
        for (const x of [153, 218, 286]) slime(layer, x, 149, c);
        break;
      case "archive":
        for (const x of [73, 132, 265, 321]) {
          rect(layer, "#0c0c1a", x - 10, 72, 23, 78);
          for (let y = 78; y < 143; y += 12) {
            rect(layer, c[2], x - 7, y, 17, 8);
            rect(layer, c[4], x + 1, y + 3, 5, 2);
          }
        }
        consoleProp(layer, 289, 150, c); door(layer, 93, 150, c);
        break;
      case "workshop":
        for (const x of [92, 293]) {
          consoleProp(layer, x, 147, c);
          rect(layer, c[4], x - 8, 93, 16, 7);
          rect(layer, c[3], x, 84, 2, 9);
        }
        crate(layer, 229, 131, 18, c);
        break;
      case "generator":
        rect(layer, "#090d1a", 150, 80, 85, 72);
        rect(layer, c[2], 154, 86, 77, 63);
        rect(layer, c[0], 168, 98, 48, 49);
        rect(layer, c[4], 190, 107, 7, 27);
        rect(layer, c[3], 183, 116, 20, 7);
        consoleProp(layer, 92, 150, c); door(layer, 295, 150, c, true);
        break;
      case "vault":
        door(layer, 91, 150, c, true);
        rect(layer, c[2], 270, 105, 48, 37);
        rect(layer, c[4], 274, 110, 40, 19);
        rect(layer, c[0], 280, 114, 29, 11);
        slime(layer, 226, 148, c); slime(layer, 318, 147, c);
        break;
      case "exit":
        consoleProp(layer, 90, 151, c); door(layer, 295, 151, c);
        break;
      case "finish":
        rect(layer, c[2], 146, 140, 91, 12);
        rect(layer, c[4], 171, 125, 40, 21);
        rect(layer, "#2e3155", 176, 128, 29, 9);
        light(layer, 191, 138, 52, c[4], "a0");
        break;
    }
  }

  function character(x, y, time, running, color) {
    const palette = { O: "#151325", H: "#ebe0ff", M: color, T: "#8b74a8" };
    const interval = running ? 105 : 240;
    const bob = prefersReduced.matches ? 0 : Math.floor(time / interval) % 2;
    rect(ctx, "#080a13", x - 15, y + 3, 31, 4);
    sprite.forEach((row, iy) => {
      [...row].forEach((pixel, ix) => {
        if (pixel === ".") return;
        const foot = running && iy === 9 ? bob * (ix < 6 ? -1 : 1) : 0;
        const blink = Math.floor(time / 220) % 21 === 19 && iy === 4 && pixel === "O";
        const paint = blink && ix > 2 && ix < 9 ? color : palette[pixel];
        rect(ctx, paint, x - 12 + ix * 2 + foot, y - 19 + iy * 2 - bob, 2, 2);
      });
    });
  }

  function draw(time) {
    const c = palettes[scene];
    const age = time - start;
    ctx.drawImage(ground, 0, 0);
    if (!prefersReduced.matches) {
      const c0 = Math.floor((Math.sin(time / 260) + 1) * 38 + 48).toString(16).padStart(2, "0");
      for (const x of [88, 294]) light(ctx, x, 125, 32, c[3], c0);
      for (let point = 0; point < 30; point++) {
        const x = (point * 97 + age * ((point % 3) + 1) * 0.006) % W;
        const y = (point * 31 + Math.sin(time / 600 + point) * 10 + H) % H;
        rect(ctx, c[4] + (point % 4 ? "3d" : "97"), x, y, point % 4 ? 1 : 2, 1);
      }
    }
    if (motion) {
      const progress = Math.min(1, (time - motion.start) / 510);
      const eased = 1 - (1 - progress) ** 2;
      current.x = motion.from + (motion.to - motion.from) * eased;
      if (progress >= 1) motion = null;
    }
    character(current.x, current.y, time, Boolean(motion), player ? "#8cf2bf" : "#c3a8ff");
    if (age < 400 && !prefersReduced.matches) {
      ctx.globalAlpha = Math.max(0, 0.56 * (1 - age / 400));
      rect(ctx, c[0], 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    nextFrame = requestAnimationFrame(draw);
  }

  function enter(key, active) {
    scene = key in palettes ? key : "lift";
    player = active;
    start = performance.now();
    motion = null;
    current = { x: 192, y: FLOOR };
    backdrop(scene);
  }

  enter("lift", 0);
  nextFrame = requestAnimationFrame(draw);
  window.addEventListener("pagehide", () => cancelAnimationFrame(nextFrame));
  window.addEventListener("pageshow", (event) => { if (event.persisted) nextFrame = requestAnimationFrame(draw); });
  return {
    enter,
    setPlayer(active) { player = active; },
    move(index) {
      const x = index === 0 ? 92 : 294;
      if (prefersReduced.matches) { current.x = x; return; }
      motion = { from: current.x, to: x, start: performance.now() };
    },
  };
}
