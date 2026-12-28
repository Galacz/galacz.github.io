// Isometric cube trail on the contact form card.
// Cubes pop up on a fixed 2:1 iso lattice wherever the pointer passes,
// then fade out on their own — so a still mouse leaves nothing behind.
// Decorative overlay: the layer never intercepts pointer events.
(() => {
  const card = document.querySelector(".contact-form-card");
  if (!card) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const layer = card.querySelector(".cube-layer");
  if (!layer) return;

  const MAX_CUBES = 48;
  const LIFE = 1600;
  const live = [];
  let lastCell = null;

  // A cell whose cube would touch a control or any text never spawns, so
  // the trail is confined to the card's blank areas.
  const PROTECTED =
    "input, textarea, button, label, .form-title, .form-sub, .form-note, .form-status";
  // Must cover the animation's overshoot (scale 1.05) and sink (2px) so a
  // cube never visually reaches a protected rect even mid-animation.
  const CLEARANCE = 1.5;
  let blocked = [];

  const measure = () => {
    const base = layer.getBoundingClientRect();
    blocked = Array.from(card.querySelectorAll(PROTECTED)).map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - base.left - CLEARANCE,
        y: rect.top - base.top - CLEARANCE,
        w: rect.width + CLEARANCE * 2,
        h: rect.height + CLEARANCE * 2,
      };
    });
  };

  const isBlocked = (bx, by, size) =>
    blocked.some(
      (r) => bx < r.x + r.w && bx + size > r.x && by < r.y + r.h && by + size > r.y
    );

  const cubeSize = () =>
    parseFloat(getComputedStyle(layer).getPropertyValue("--cube")) || 16;

  const spawn = (gx, gy, size, depth) => {
    const cube = document.createElement("span");
    cube.className = "cube";
    cube.style.left = `${gx - size / 2}px`;
    cube.style.top = `${gy - size / 4}px`;
    // Nearer cells (larger col+row) must paint over farther ones.
    cube.style.zIndex = String(depth);
    layer.appendChild(cube);
    live.push(cube);
    if (live.length > MAX_CUBES) live.shift().remove();

    cube.animate(
      [
        {
          opacity: 0,
          transform: "translateY(3px) scale(0.5)",
          offset: 0,
          easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        },
        {
          opacity: 1,
          transform: "translateY(0) scale(1.05)",
          offset: 0.2,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
        { opacity: 1, transform: "scale(1)", offset: 0.32 },
        {
          opacity: 1,
          transform: "scale(1)",
          offset: 0.68,
          easing: "ease-in",
        },
        { opacity: 0, transform: "translateY(2px) scale(0.94)", offset: 1 },
      ],
      { duration: LIFE }
    ).onfinish = () => {
      const index = live.indexOf(cube);
      if (index > -1) live.splice(index, 1);
      cube.remove();
    };
  };

  card.addEventListener("pointermove", (event) => {
    const rect = layer.getBoundingClientRect();
    const size = cubeSize();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // Invert the 2:1 iso projection to find the lattice cell under the
    // pointer; rounding snaps the trail to fixed grid positions.
    const u = px / (size / 2);
    const v = py / (size / 4);
    const col = Math.round((u + v) / 2);
    const row = Math.round((v - u) / 2);
    const key = `${col},${row}`;
    if (key === lastCell) return;
    lastCell = key;

    const gx = (col - row) * (size / 2);
    const gy = (col + row) * (size / 4);
    if (gx < -size || gy < -size || gx > rect.width + size || gy > rect.height + size) return;
    if (isBlocked(gx - size / 2, gy - size / 4, size)) return;

    spawn(gx, gy, size, col + row);
  });

  card.addEventListener("pointerleave", () => {
    lastCell = null;
  });

  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(measure, 180);
  });
  if (document.fonts) document.fonts.ready.then(measure);

  measure();
})();
