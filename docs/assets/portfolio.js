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
function buildMesh(shape) {
  const tau = Math.PI * 2;
  const rings = 156;
  const sides = 28;
  const points = [];
  const faces = [];
  function curve(t) {
    const radius = 1.8 + 0.76 * Math.cos(3 * t);
    if (shape === 1) return [2 * Math.cos(t), 1.7 * Math.sin(t), 1.14 * Math.sin(3 * t)];
    if (shape === 2) return [2.1 * Math.cos(t), 1.45 * Math.sin(2 * t), Math.sin(t)];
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
    const tube = shape === 0 ? 0.65 : 0.8;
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

function setupSculpture(canvas) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const spin = document.querySelector("#spin");
  const change = document.querySelector("#change");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reducedMotion.matches;
  let visible = false;
  let shape = 0;
  let mesh = buildMesh(shape);
  let angle = -0.36;
  let tilt = -0.32;
  let drag = null;
  let frame;
  let previousTime = 0;
  let width, height;

  function render() {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const pitch = Math.cos(tilt);
    const roll = Math.sin(tilt);
    const scale = Math.min(width / 6.6, height / 6.5);
    const screen = mesh.points.map(([x, y, z]) => {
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
    pen.clearRect(0, 0, width, height);
    // Paint the nearest rings last so that the three crossings stay legible.
    for (const face of mesh.faces) {
      const [a, b, c, d] = face.indices;
      face.depth = (screen[a][2] + screen[b][2] + screen[c][2] + screen[d][2]) / 4;
    }
    mesh.faces.sort((a, b) => a.depth - b.depth);
    pen.lineJoin = "round";
    pen.lineWidth = Math.max(0.68, scale * 0.012);
    pen.strokeStyle = "#82a8ff";
    for (const face of mesh.faces) {
      pen.beginPath();
      for (const index of face.indices) {
        const point = screen[index];
        pen.lineTo(left + point[0], top + point[1]);
      }
      pen.closePath();
      pen.fillStyle = face.depth < -0.5 ? "#172645" : face.depth < 0.45 ? "#203863" : "#294779";
      pen.fill();
      pen.stroke();
    }
  }

  function animate(time) {
    if (time - previousTime >= 48) {
      angle += Math.min(time - previousTime, 80) * 0.00012;
      previousTime = time;
      render();
    }
    frame = requestAnimationFrame(animate);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    spin.classList.toggle("paused", !playing);
    spin.title = playing ? "Pause rotation" : "Start rotation";
    spin.setAttribute("aria-label", spin.title);
    if (visible && playing && !drag && !document.hidden) frame = requestAnimationFrame(animate);
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(canvas);
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    syncPlayback();
  });
  spin.addEventListener("click", () => {
    playing = !playing;
    syncPlayback();
  });
  change.addEventListener("click", () => {
    shape = (shape + 1) % 3;
    mesh = buildMesh(shape);
    render();
  });
  canvas.addEventListener("pointerdown", event => {
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, angle, tilt };
    syncPlayback();
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag) return;
    angle = drag.angle + (event.clientX - drag.x) * 0.01;
    tilt = drag.tilt + (event.clientY - drag.y) * 0.01;
    render();
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
    syncPlayback();
  });
  spin.parentElement.hidden = false;
}
