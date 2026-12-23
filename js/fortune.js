// Design fortune draw — cycles fortunes with a flicker, then lands one.
(() => {
  const btn = document.getElementById("fortune-btn");
  const card = document.getElementById("fortune-card");
  const idEl = document.getElementById("fortune-id");
  const textEl = document.getElementById("fortune-text");
  const doEl = document.getElementById("fortune-do");
  const avoidEl = document.getElementById("fortune-avoid");
  const countEl = document.getElementById("fortune-count");
  if (!btn || !card) return;

  const FORTUNES = [
    { t: "Ship the rough version.", d: "share it early", a: "the 14th hero variant" },
    { t: "The user already answered.", d: "replay that interview clip", a: "asking designers instead" },
    { t: "Whiteboard beats Figma today.", d: "sketch badly on purpose", a: "nudging pixels" },
    { t: "Subtract with confidence.", d: "delete one feature", a: "another onboarding step" },
    { t: "Borrow patterns, not identity.", d: "steal like a system", a: "reinventing the date picker" },
    { t: "Face the avoided question.", d: "open that research doc", a: "a new color palette" },
    { t: "Small steps. Better habits.", d: "fix one micro-interaction", a: "a full redesign today" },
    { t: "Talk to a human.", d: "ten minutes with a real user", a: "dashboard deep-diving" },
    { t: "Reframe the brief.", d: "rewrite your task as a question", a: "solving the wrong problem faster" },
    { t: "Rest is research.", d: "close the laptop early", a: "judging your work at 2 a.m." },
    { t: "Write the copy first.", d: "say it in plain words", a: "decorating empty structure" },
    { t: "One flow, done well.", d: "finish the happy path", a: "twelve half-started screens" },
  ];

  let drawing = false;
  let draws = 0;
  let lastIdx = -1;

  const render = (f, idx) => {
    idEl.textContent = `No. ${String(idx + 1).padStart(2, "0")}`;
    textEl.textContent = f.t;
    doEl.textContent = f.d;
    avoidEl.textContent = f.a;
  };

  btn.addEventListener("click", () => {
    if (drawing) return;
    drawing = true;
    card.classList.add("is-drawing");
    btn.disabled = true;

    let ticks = 0;
    const totalTicks = 14;
    const cycle = () => {
      const idx = Math.floor(Math.random() * FORTUNES.length);
      render(FORTUNES[idx], idx);
      ticks++;
      if (ticks < totalTicks) {
        // slow down near the end, like a slot machine settling
        setTimeout(cycle, 55 + ticks * ticks * 1.6);
      } else {
        let final = Math.floor(Math.random() * FORTUNES.length);
        if (final === lastIdx) final = (final + 1) % FORTUNES.length;
        lastIdx = final;
        render(FORTUNES[final], final);
        card.classList.remove("is-drawing");
        card.classList.add("is-landed");
        setTimeout(() => card.classList.remove("is-landed"), 600);
        draws++;
        countEl.textContent =
          draws === 1
            ? "Draw #1 — the stick has spoken."
            : `Draw #${draws} — we don't judge repeat pulls.`;
        btn.disabled = false;
        drawing = false;
      }
    };
    cycle();
  });
})();
