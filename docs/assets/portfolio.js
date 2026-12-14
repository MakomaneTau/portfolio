"use strict";

const printButton = document.querySelector("#print");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
}

const wave = document.querySelector("#wave");
if (wave) drawWave(wave);

const knot = document.querySelector("#knot");
if (knot) setupSculpture(knot);

function drawWave(canvas) {
  const pen = canvas.getContext("2d");
  const gradient = pen.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, "#455fff");
  gradient.addColorStop(0.35, "#7299ff");
  gradient.addColorStop(0.58, "#8fecff");
  gradient.addColorStop(0.8, "#7086fe");
  gradient.addColorStop(1, "#754bfb");
  pen.strokeStyle = gradient;
  pen.globalAlpha = 0.62;
  pen.lineWidth = 1.6;
  for (let line = 0; line < 64; line++) {
    pen.beginPath();
    const phase = line / 63;
    for (let x = 0; x <= canvas.width; x += 2) {
      const t = x / canvas.width;
      const envelope = Math.exp(-12 * (t - 0.54) ** 2);
      const signal = Math.sin(t * 16 + phase * 3.4) + 0.37 * Math.sin(t * 27 - phase * 4);
      const y = 280 + 120 * signal * envelope + 45 * (phase - 0.5);
      pen.lineTo(x, y);
    }
    pen.stroke();
  }
}

// Sample a closed curve and wrap a circular cross-section around its tangent.
function buildMesh() {
  const tau = Math.PI * 2;
  const rings = 156;
  const sides = 28;
  const points = [];
  const faces = [];
  function curve(t) {
    const radius = 1.8 + 0.76 * Math.cos(3 * t);
    return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 1.05 * Math.sin(3 * t)];
  }
  for (let ring = 0; ring < rings; ring++) {
    const t = tau * ring / rings;
    const [x, y, z] = curve(t);
    const [nextX, nextY, nextZ] = curve(t + 0.001);
    const dx = nextX - x;
    const dy = nextY - y;
    const dz = nextZ - z;
    const length = Math.hypot(dx, dy, dz);
    const planar = Math.hypot(dx, dy);
    const tube = 0.65;
    for (let side = 0; side < sides; side++) {
      const angle = tau * side / sides;
      const u = tube * Math.cos(angle);
      const v = tube * Math.sin(angle);
      points.push([
        x - u * dy / planar - v * dx * dz / (planar * length),
        y + u * dx / planar - v * dy * dz / (planar * length),
        z + v * planar / length
      ]);
      const start = ring * sides;
      const end = ((ring + 1) % rings) * sides;
      const next = (side + 1) % sides;
      faces.push({ indices: [start + side, start + next, end + next, end + side], depth: 0 });
    }
  }
  return { points, faces };
}

function projectMesh(points, width, height, angle, tilt) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const pitch = Math.cos(tilt);
  const roll = Math.sin(tilt);
  const scale = Math.min(width / 6.6, height / 6.5);
  const screen = points.map(([x, y, z]) => {
    const rotatedY = x * sin + y * cos;
    return [
      (x * cos - y * sin) * scale,
      (rotatedY * pitch - z * roll) * scale,
      rotatedY * roll + z * pitch
    ];
  });
  const xs = screen.map(point => point[0]);
  const ys = screen.map(point => point[1]);
  const left = (width - Math.max(...xs) - Math.min(...xs)) / 2;
  const top = (height - Math.max(...ys) - Math.min(...ys)) / 2;
  for (const point of screen) {
    point[0] += left;
    point[1] += top;
  }
  return { screen, lineWidth: Math.max(0.68, scale * 0.012) };
}

function drawMesh(pen, faces, { screen, lineWidth }, opacity) {
  // Paint the nearest rings last so that the crossings stay legible.
  for (const face of faces) {
    const [a, b, c, d] = face.indices;
    face.depth = (screen[a][2] + screen[b][2] + screen[c][2] + screen[d][2]) / 4;
  }
  faces.sort((a, b) => a.depth - b.depth);
  pen.globalAlpha = opacity;
  pen.lineJoin = "round";
  pen.lineWidth = lineWidth;
  pen.strokeStyle = "#82a8ff";
  for (const face of faces) {
    pen.beginPath();
    for (const index of face.indices) {
      const [x, y] = screen[index];
      pen.lineTo(x, y);
    }
    pen.closePath();
    pen.fillStyle = face.depth < -0.5 ? "#172645" : face.depth < 0.45 ? "#203863" : "#294779";
    pen.fill();
    pen.stroke();
  }
}

function drawPhrase(pen, lines, center) {
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  for (const { text, font, baseline } of lines) {
    pen.font = font;
    pen.fillText(text, center, baseline);
  }
}

function layoutPhrase(words, width, height) {
  const size = Math.min(width * 0.113, height * 0.163);
  const lines = [
    { text: words[0], font: `700 ${size}px Arial, sans-serif` },
    { text: words[1], font: `800 ${size * 2.42}px Arial, sans-serif` }
  ];
  // Sample the same glyphs we paint so the particles land inside the letters.
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const ink = mask.getContext("2d");
  const gap = size * 0.18;
  let bottom = 0;
  for (const line of lines) {
    ink.font = line.font;
    const metrics = ink.measureText(line.text);
    line.baseline = bottom + metrics.actualBoundingBoxAscent;
    bottom = line.baseline + metrics.actualBoundingBoxDescent + gap;
  }
  const top = (height - bottom + gap) / 2;
  for (const line of lines) line.baseline += top;
  drawPhrase(ink, lines, width / 2);
  const { data } = ink.getImageData(0, 0, width, height);
  const points = [];
  const step = Math.max(2, Math.round(width / 145));
  for (let x = 0; x < width; x += step) {
    for (let y = 0; y < height; y += step) {
      if (data[(y * width + x) * 4 + 3] > 128) points.push([x, y]);
    }
  }
  return { lines, points };
}

function ease(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function drawParticles(pen, sources, targets, reveal, width, height) {
  pen.globalAlpha = ease(reveal / 0.24) * (1 - ease((reveal - 0.8) / 0.2));
  pen.fillStyle = "#91b3ff";
  const size = Math.max(1.3, width / 260);
  for (let index = 0; index < targets.length; index++) {
    const [x, y] = sources[Math.floor(index * sources.length / targets.length)];
    const [targetX, targetY] = targets[index];
    const delay = (index % 17) / 16 * 0.22;
    const travel = ease((reveal - delay) / 0.78);
    const arc = Math.sin(travel * Math.PI);
    const nextX = x + (targetX - x) * travel + arc * Math.sin(index * 2.4) * width * 0.11;
    const nextY = y + (targetY - y) * travel + arc * (Math.cos(index * 1.7) - 0.5) * height * 0.13;
    pen.fillRect(nextX, nextY, size, size);
  }
}

function setupSculpture(canvas) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const spin = document.querySelector("#spin");
  const change = document.querySelector("#change");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mesh = buildMesh();
  const words = canvas.getAttribute("aria-label").split(" ");
  const lastWord = words.pop();
  const messageLines = [words.join(" "), lastWord];
  let playing = !reducedMotion.matches;
  let visible = false;
  let reveal = reducedMotion.matches ? 1 : 0;
  let destination = reveal;
  let hold = 0;
  let angle = -0.36;
  let tilt = -0.32;
  let drag = null;
  let frame;
  let previousTime = 0;
  let width, height;
  let phrase, gradient, projection;

  function render() {
    if (!phrase) return;
    canvas.classList.toggle("draggable", reveal === 0);
    pen.clearRect(0, 0, width, height);
    if (reveal < 1) {
      projection ??= projectMesh(mesh.points, width, height, angle, tilt);
      const opacity = 1 - ease(reveal / 0.36);
      if (opacity > 0) drawMesh(pen, mesh.faces, projection, opacity);
      if (reveal > 0) {
        projection.particles ??= projection.screen.filter((_, index) => index % 3 === 0)
          .sort((first, second) => first[0] - second[0]);
        drawParticles(pen, projection.particles, phrase.points, reveal, width, height);
      }
    }
    if (reveal > 0.72) {
      pen.globalAlpha = ease((reveal - 0.72) / 0.28);
      pen.fillStyle = gradient;
      drawPhrase(pen, phrase.lines, width / 2);
    }
    pen.globalAlpha = 1;
  }

  function setDestination(next) {
    destination = next;
    hold = 0;
    change.title = destination ? "Show wireframe" : "Show message";
    change.setAttribute("aria-label", change.title);
  }

  function animate(time) {
    const elapsed = time - previousTime;
    if (elapsed >= (reveal === 0 ? 42 : 25)) {
      previousTime = time;
      const delta = Math.min(elapsed, 80);
      if (reveal === destination) {
        hold += delta;
        if (hold >= (destination ? 3800 : 1700)) setDestination(1 - destination);
      }
      if (reveal !== destination) {
        const direction = destination ? 1 : -1;
        reveal = Math.max(0, Math.min(1, reveal + direction * delta / 1600));
        render();
      } else if (reveal === 0) {
        angle += delta * 0.00012;
        projection = null;
        render();
      }
    }
    frame = requestAnimationFrame(animate);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    spin.classList.toggle("paused", !playing);
    spin.title = playing ? "Pause animation" : "Play animation";
    spin.setAttribute("aria-label", spin.title);
    if (visible && playing && !drag && !document.hidden) {
      previousTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    phrase = layoutPhrase(messageLines, width, height);
    gradient = pen.createLinearGradient(0, height * 0.34, 0, height * 0.72);
    gradient.addColorStop(0, "#ecf3ff");
    gradient.addColorStop(0.56, "#b9ceff");
    gradient.addColorStop(1, "#82a8ff");
    projection = null;
    render();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(canvas);
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    if (!playing) {
      reveal = 1;
      setDestination(reveal);
      render();
    }
    syncPlayback();
  });
  spin.addEventListener("click", () => {
    playing = !playing;
    syncPlayback();
  });
  change.addEventListener("click", () => {
    setDestination(1 - destination);
    if (!playing) {
      reveal = destination;
      render();
    }
  });
  canvas.addEventListener("pointerdown", event => {
    if (reveal !== 0 || !event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, angle, tilt };
    syncPlayback();
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || reveal !== 0 || !event.isPrimary) return;
    angle = drag.angle + (event.clientX - drag.x) * 0.01;
    tilt = drag.tilt + (event.clientY - drag.y) * 0.01;
    projection = null;
    render();
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
    syncPlayback();
  });
  setDestination(reveal);
  syncPlayback();
  spin.parentElement.hidden = false;
}
