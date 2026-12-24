// Chaos → Order intro animation.
// Decorative fragments fly in and scatter, real content settles from
// random offsets into the final layout, title text decodes character by
// character, then fragments converge into the headline and dissolve.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("js-intro")) return;

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const vw = () => window.innerWidth;
  const vh = () => window.innerHeight;

  const SETTLE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const CONTENT_START = 420; // ms before content starts settling
  const CONTENT_STEP = 70;
  const CONTENT_DUR = 950;

  const title = document.querySelector(".hero-card") || document.querySelector(".hero-stage");
  const targets = [...document.querySelectorAll("[data-chaos]")];
  if (!targets.length) return;

  // ---- 1. Hide targets without layout shift, prepare scattered state ----
  targets.forEach((el) => {
    el.style.visibility = "hidden";
  });

  const scatterTransform = () => {
    const x = rand(-0.45, 0.45) * vw();
    const y = rand(-0.4, 0.4) * vh();
    const rot = rand(-50, 50);
    const scale = rand(0.55, 1.5);
    return `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
  };

  // ---- 2. Decorative fragment layer ----
  const layer = document.createElement("div");
  layer.className = "chaos-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  const words = [
    "wireframe", "user flow", "empathy", "iterate", "prototype",
    "systems", "friction", "research", "IA", "grid", "8pt", "a11y",
    "lo-fi", "sync", "affinity map", "edge case",
  ];

  const anchor = () => {
    const r = title.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const fragments = [];
  const FRAG_COUNT = Math.min(30, Math.floor(vw() / 48));

  for (let i = 0; i < FRAG_COUNT; i++) {
    const kind = pick(["line", "line", "circle", "plus", "word", "word"]);
    const el = document.createElement("span");
    el.className = `chaos-frag chaos-frag--${kind}`;
    if (kind === "word") el.textContent = pick(words);
    if (kind === "plus") el.textContent = "+";
    if (kind === "line") el.style.width = `${rand(36, 130)}px`;
    if (kind === "circle") {
      const d = rand(10, 34);
      el.style.width = `${d}px`;
      el.style.height = `${d}px`;
    }
    layer.appendChild(el);

    fragments.push({
      el,
      // scattered resting spot (viewport coords)
      sx: rand(0.04, 0.96) * vw(),
      sy: rand(0.05, 0.92) * vh(),
      rot: rand(-90, 90),
      // spawn far away from the resting spot
      ox: rand(-0.5, 0.5) * vw() + (Math.random() < 0.5 ? -0.6 : 0.6) * vw(),
      oy: rand(-0.5, 0.5) * vh(),
      delay: rand(0, 320),
    });
  }

  const a0 = anchor();
  fragments.forEach((f) => {
    const el = f.el;
    el.style.left = `${f.sx}px`;
    el.style.top = `${f.sy}px`;
    const dx = a0.x - f.sx;
    const dy = a0.y - f.sy;
    el.animate(
      [
        {
          transform: `translate(-50%, -50%) translate(${f.ox}px, ${f.oy}px) rotate(${f.rot * 2}deg) scale(1.4)`,
          opacity: 0,
        },
        {
          transform: "translate(-50%, -50%)",
          opacity: 0.85,
          offset: 0.45,
        },
        {
          transform: `translate(-50%, -50%) translate(${dx * 0.92}px, ${dy * 0.92}px) rotate(${f.rot + 180}deg) scale(0.2)`,
          opacity: 0,
        },
      ],
      {
        duration: 1900,
        delay: f.delay,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        fill: "both",
      }
    );
  });

  // ---- 3. Content settle, staggered (headline lines land last) ----
  const ordered = targets.sort((a, b) => {
    const rank = (el) => (el.hasAttribute("data-scramble") ? 2 : el.closest(".hero-title") ? 1 : 0);
    return rank(a) - rank(b);
  });

  ordered.forEach((el, i) => {
    el.style.visibility = "visible";
    el.animate(
      [
        {
          transform: scatterTransform(),
          opacity: 0.25,
          filter: "blur(7px)",
        },
        {
          transform: "translate(0px, 0px) rotate(0deg) scale(1)",
          opacity: 1,
          filter: "blur(0px)",
        },
      ],
      {
        duration: CONTENT_DUR,
        delay: CONTENT_START + i * CONTENT_STEP,
        easing: SETTLE_EASE,
        fill: "backwards",
      }
    );
  });

  // ---- 4. Title scramble-decode ----
  const GLYPHS = "▚▞░▒▓#%@&*+=/\\<>{}[]|~^§¤∆∑Ω";
  const scramblers = [];

  document.querySelectorAll("[data-scramble]").forEach((line, li) => {
    const finalText = line.textContent;
    const chars = [...finalText];
    const startAt = performance.now() + CONTENT_START + (ordered.length - 2 + li) * CONTENT_STEP + 120;
    const decodeDur = 780;
    scramblers.push({ line, chars, startAt, decodeDur });
  });

  if (scramblers.length) {
    const tick = (now) => {
      let done = true;
      for (const s of scramblers) {
        const t = (now - s.startAt) / s.decodeDur;
        if (t < 0) {
          done = false;
          s.line.textContent = s.chars
            .map((c) => (c === " " ? " " : pick(GLYPHS)))
            .join("");
          continue;
        }
        const locked = Math.floor(t * s.chars.length);
        if (locked < s.chars.length) done = false;
        s.line.textContent = s.chars
          .map((c, i) => {
            if (c === " " || i < locked) return c;
            return pick(GLYPHS);
          })
          .join("");
      }
      if (!done) requestAnimationFrame(tick);
      else scramblers.forEach((s) => (s.line.textContent = s.chars.join("")));
    };
    requestAnimationFrame(tick);
  }

  // ---- 5. Cleanup ----
  const total =
    CONTENT_START + ordered.length * CONTENT_STEP + CONTENT_DUR + 200;
  setTimeout(() => {
    layer.remove();
    targets.forEach((el) => {
      el.style.visibility = "";
      el.style.transform = "";
    });
    root.classList.remove("js-intro");
  }, total);
})();
