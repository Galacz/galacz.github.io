// "Replay the build" — an opt-in Figma-style construction show for the Work
// page. Wireframe boxes are measured from the real sections, named cursors
// fly in and "draw / write / place" them, then the overlay develops into the
// live page underneath (the boxes were measured from it, so it lines up).
// Everything is locked while the show runs: the overlay swallows pointer
// events and body scroll is frozen. Click or Esc skips to the reveal.
(() => {
  const trigger = document.getElementById("build-trigger");
  if (!trigger) return;

  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CURSORS = [
    { name: "Zhe", color: "#e8476b" },
    { name: "Mira", color: "#2ecc71" },
    { name: "Kai", color: "#0d3b46" },
    { name: "Noor", color: "#f2a03d" },
    { name: "Pix", color: "#7c5cff" },
  ];

  const TARGETS = [
    [".work-hero-left", "the page title", "type"],
    [".work-hero-right", "the intro copy", "type"],
    ["#works .about-section-head", "the section heading", "draw"],
    [".works-hint", "the hint line", "type"],
    [".timeline--works > .tl-item:nth-child(1)", "a project card", "draw"],
    [".timeline--works > .tl-item:nth-child(2)", "a project card", "place"],
    [".timeline--works > .tl-item:nth-child(3)", "a project card", "draw"],
    [".timeline--works > .tl-item:nth-child(4)", "a project card", "place"],
    [".skills-cols", "the skills grid", "draw"],
  ];

  const VERB = { draw: "framing", type: "writing", place: "dropping an image into" };

  let overlay = null;
  let running = false;
  let keyHandler = null;

  const makeCursor = (spec, x, y) => {
    const el = document.createElement("div");
    el.className = "bcursor";
    el.style.setProperty("--c", spec.color);
    el.style.transform = `translate(${x}px, ${y}px)`;
    el.innerHTML =
      '<svg viewBox="0 0 12 16" width="13" height="17" aria-hidden="true">' +
      '<path d="M1 1v11.2l3-2.5 2.1 4.3 2.1-1-2.1-4.2H10z" fill="var(--c)" stroke="#fff" stroke-width="0.8"/></svg>' +
      `<span class="bcursor-name">${spec.name}</span>`;
    return { el, x, y, name: spec.name };
  };

  const finish = () => {
    if (!running) return;
    running = false;
    if (keyHandler) {
      document.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
    overlay.classList.add("is-developing");
    const shell = overlay;
    setTimeout(() => {
      shell.remove();
      document.body.classList.remove("is-building");
    }, REDUCED ? 60 : 540);
  };

  const start = () => {
    if (running) return;
    running = true;

    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.classList.add("is-building");

    overlay = document.createElement("div");
    overlay.className = "build-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);

    const tasks = [];
    TARGETS.forEach(([selector, label, action]) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;

      const box = document.createElement("div");
      box.className = `wf-box wf-box--${action}`;
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
      if (action === "type") {
        box.innerHTML =
          '<i class="wf-bar" style="width:52%"></i>' +
          '<i class="wf-bar" style="width:88%"></i>' +
          '<i class="wf-bar" style="width:70%"></i>';
      }
      overlay.appendChild(box);
      tasks.push({ box, rect, label, action });
    });

    const hud = document.createElement("div");
    hud.className = "build-hud";
    hud.innerHTML =
      '<p class="build-caption">Assembling the crew…</p>' +
      '<div class="build-progress"><i></i></div>';
    overlay.appendChild(hud);
    const caption = hud.querySelector(".build-caption");
    const bar = hud.querySelector(".build-progress i");

    const cursors = CURSORS.map((spec, i) => {
      const angle = (i / CURSORS.length) * Math.PI * 2;
      const cursor = makeCursor(
        spec,
        innerWidth / 2 + Math.cos(angle) * innerWidth * 0.42,
        innerHeight / 2 + Math.sin(angle) * innerHeight * 0.4
      );
      overlay.appendChild(cursor.el);
      return cursor;
    });

    const step = REDUCED ? 0 : 380;
    const lead = REDUCED ? 0 : 430;
    let end = REDUCED ? 400 : 900;

    tasks.forEach((task, i) => {
      const at = 300 + i * step;
      end = Math.max(end, at + lead + 500);

      setTimeout(() => {
        if (!overlay.isConnected) return;
        const cursor = cursors[i % cursors.length];
        caption.textContent = `${cursor.name} is ${VERB[task.action]} ${task.label}…`;

        const tx = task.rect.left + 10;
        const ty = task.rect.top + 6;
        if (REDUCED) {
          cursor.x = tx;
          cursor.y = ty;
          cursor.el.style.transform = `translate(${tx}px, ${ty}px)`;
          task.box.classList.add("is-on");
          return;
        }
        cursor.el.animate(
          [
            { transform: `translate(${cursor.x}px, ${cursor.y}px)` },
            { transform: `translate(${tx}px, ${ty}px)` },
          ],
          { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        );
        cursor.x = tx;
        cursor.y = ty;

        setTimeout(() => {
          if (!overlay.isConnected) return;
          task.box.classList.add("is-on");
          task.box.animate(
            [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
            { duration: 420, easing: "ease-out", fill: "both" }
          );
        }, lead);
      }, at);
    });

    if (!REDUCED) {
      bar.animate([{ width: "0%" }, { width: "100%" }], {
        duration: end,
        easing: "linear",
        fill: "forwards",
      });
    } else {
      bar.style.width = "100%";
    }

    setTimeout(() => {
      if (overlay.isConnected) {
        caption.textContent = "Handing off — developing the page…";
      }
    }, end - 200);
    setTimeout(finish, end + 350);

    overlay.addEventListener("pointerdown", finish);
    keyHandler = (event) => {
      if (event.key === "Escape") finish();
    };
    document.addEventListener("keydown", keyHandler);
  };

  trigger.addEventListener("click", start);
})();
