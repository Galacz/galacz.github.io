// Mobile navigation
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const open = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  siteNav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );
}

// Generic scroll reveal for below-the-fold sections
const revealEls = document.querySelectorAll("[data-reveal]");
if (revealEls.length) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.1}s`;
    revealObserver.observe(el);
  });
}

// Entrance reveal (skipped when the chaos intro owns these elements)
const introActive = document.documentElement.classList.contains("js-intro");

if (!introActive) {
  const revealTargets = document.querySelectorAll(
    ".hero-status, .hero-lede, .hero-bottom"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach((el, i) => {
    el.style.transitionDelay = `${0.1 + i * 0.12}s`;
    observer.observe(el);
  });
}

// Title line mask animation
if (!introActive) {
  document.querySelectorAll(".hero-title .line").forEach((line, i) => {
    const text = line.textContent;
    line.textContent = "";
    const inner = document.createElement("span");
    inner.textContent = text;
    inner.style.display = "inline-block";
    inner.style.transform = "translateY(110%)";
    inner.style.transition = "transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)";
    inner.style.transitionDelay = `${i * 0.1}s`;
    line.appendChild(inner);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        inner.style.transform = "translateY(0)";
      })
    );
  });
}

// Entry motion: the frosted bar drops in, every nav item slides + scramble-
// decodes, the hero card scales up while its lines rise, and the identity
// words fly in around it.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const GLYPHS = "▚▞░▒▓#%@&*+=/\\<>{}[]|~^§¤∆∑Ω";
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const BACK_OUT = "cubic-bezier(0.34, 1.56, 0.64, 1)";
  const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";

  const decode = (el, delay, decodeDur) => {
    const finalText = el.textContent;
    const chars = [...finalText];
    const startAt = performance.now() + delay;
    const tick = (now) => {
      const t = (now - startAt) / decodeDur;
      if (t < 0) {
        el.textContent = chars.map((c) => (c === " " ? " " : pick(GLYPHS))).join("");
        requestAnimationFrame(tick);
        return;
      }
      const locked = Math.floor(t * chars.length);
      if (locked < chars.length) {
        el.textContent = chars.map((c, ci) => (c === " " || ci < locked ? c : pick(GLYPHS))).join("");
        requestAnimationFrame(tick);
      } else {
        el.textContent = finalText;
      }
    };
    requestAnimationFrame(tick);
  };

  const slide = (el, from, delay, dur = 700, easing = BACK_OUT) => {
    el.animate(
      [
        Object.assign({ opacity: 0, filter: "blur(5px)" }, from),
        { opacity: 1, filter: "blur(0px)", transform: "none" },
      ],
      { duration: dur, delay, easing, fill: "backwards" }
    );
  };

  const header = document.querySelector(".site-header");
  if (header) slide(header, { transform: "translateY(-100%)" }, 0, 650, SETTLE);

  const logo = document.querySelector(".logo");
  if (logo) {
    slide(logo, { transform: "translateX(-28px)" }, 120);
    decode(logo, 120, 600);
  }

  document.querySelectorAll(".site-nav a").forEach((a, i) => {
    const d = 180 + i * 70;
    slide(a, { transform: "translateY(18px)" }, d);
    decode(a, d, 600);
  });

  const meta = document.querySelector(".header-meta");
  if (meta) slide(meta, { transform: "translateX(20px)" }, 260);

  const toggle = document.querySelector(".nav-toggle");
  if (toggle) slide(toggle, { transform: "translateY(-10px)" }, 260);

  const card = document.querySelector(".hero-card");
  if (card) {
    slide(card, { transform: "scale(0.94) translateY(14px)" }, 150, 800, SETTLE);
    document.querySelectorAll(".hero-name-en, .hero-card-lede, .hero-card-line").forEach((el, i) => {
      const d = 300 + i * 90;
      slide(el, { transform: "translateY(14px)" }, d);
      decode(el, d, 600);
    });
  }

  document.querySelectorAll("[data-word]").forEach((el, i) => {
    const delay = 250 + i * 90;
    const ang = Math.random() * Math.PI * 2;
    const dist = 140 + Math.random() * 180;
    const rot = Math.random() * 40 - 20;
    el.animate(
      [
        { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px) scale(0.6) rotate(${rot}deg)`, opacity: 0, filter: "blur(7px)" },
        { transform: "none", opacity: 1, filter: "blur(0px)" },
      ],
      { duration: 950, delay, easing: BACK_OUT, fill: "backwards" }
    );
    decode(el, delay, 700);
  });
})();

// CTA code bar: types the snippet char-by-char on view, then "runs" it to
// reveal the output. Static markup is the no-JS / reduced-motion fallback.
(() => {
  const bar = document.querySelector("[data-code-bar]");
  if (!bar) return;
  const codeEl = bar.querySelector("[data-code]");
  const status = bar.querySelector("[data-code-status]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = bar.querySelector("[data-code-toggle]");
  const body = bar.querySelector(".code-bar-body");

  const animateBody = (collapse) => {
    if (!body) return;
    body.getAnimations().forEach((a) => a.cancel());
    if (reduced) {
      body.style.height = body.style.paddingTop = body.style.paddingBottom = "";
      body.style.overflow = "";
      body.style.display = collapse ? "none" : "";
      return;
    }
    body.style.overflow = "hidden";
    if (collapse) {
      const cs = getComputedStyle(body);
      const startH = body.offsetHeight;
      const anim = body.animate(
        [
          { height: startH + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 },
          { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 },
        ],
        { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => { body.style.display = "none"; body.style.overflow = ""; };
    } else {
      body.style.display = "";
      body.style.height = body.style.paddingTop = body.style.paddingBottom = "";
      const endH = body.offsetHeight;
      const cs = getComputedStyle(body);
      const anim = body.animate(
        [
          { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 },
          { height: endH + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 },
        ],
        { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => {
        body.style.height = body.style.paddingTop = body.style.paddingBottom = "";
        body.style.overflow = "";
      };
    }
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      if (!toggle.classList.contains("is-ready")) return;
      const collapse = !bar.classList.contains("is-collapsed");
      bar.classList.toggle("is-collapsed", collapse);
      toggle.setAttribute("aria-expanded", String(!collapse));
      const label = collapse ? "Expand code" : "Collapse code";
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
      animateBody(collapse);
    });
  }

  const enableRun = () => {
    if (toggle) toggle.classList.add("is-ready");
    const runTok = codeEl.querySelector(".tk-run");
    if (!runTok) return;
    runTok.classList.add("is-ready");
    runTok.setAttribute("role", "button");
    runTok.setAttribute("tabindex", "0");
    runTok.title = "Run — download portfolio (PDF)";
    const go = () => {
      const a = document.createElement("a");
      a.href = "downloads/portfolio.pdf";
      a.download = "";
      a.click();
    };
    runTok.addEventListener("click", go);
    runTok.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  };

  const run = () => {
    status.textContent = reduced ? "compiled ✓" : "compiling…";
    if (reduced) { enableRun(); return; }

    // Flatten the highlighted markup into a [char, tokenClass] sequence.
    const seq = [];
    codeEl.childNodes.forEach((n) => {
      const cls = n.nodeType === 1 ? n.className : null;
      for (const ch of n.textContent) seq.push([ch, cls]);
    });
    codeEl.textContent = "";

    let i = 0, span = null, spanCls = Symbol();
    const step = () => {
      if (i >= seq.length) {
        status.textContent = "compiled ✓";
        enableRun();
        return;
      }
      const [ch, cls] = seq[i++];
      if (cls !== spanCls) {
        spanCls = cls;
        span = document.createElement("span");
        if (cls) span.className = cls;
        codeEl.appendChild(span);
      }
      span.textContent += ch;
      setTimeout(step, ch === "\n" ? 110 : 15);
    };
    step();
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { io.disconnect(); run(); }
      });
    },
    { threshold: 0.35 }
  );
  io.observe(bar);
})();

// Works timeline: continuous scroll-progress fill along the rail; nodes fill
// in once the fill tip passes them.
(() => {
  const tl = document.querySelector("[data-tl-progress]");
  if (!tl) return;
  const items = Array.from(tl.children);
  if (!items.length) return;
  const update = () => {
    const rect = tl.getBoundingClientRect();
    const vh = window.innerHeight > 0 ? window.innerHeight : 800;
    const center = vh * 0.5;
    const start = items[0].offsetTop + 13;
    const end = items[items.length - 1].offsetTop + 13;
    const filled = Math.min(Math.max(center - rect.top - start, 0), end - start);
    tl.style.setProperty("--tl-fill", `${filled}px`);
    items.forEach((li) =>
      li.classList.toggle("is-passed", rect.top + li.offsetTop + 13 <= center)
    );
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
