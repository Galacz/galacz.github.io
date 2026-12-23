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

// Entrance reveal (runs even without scroll — hero is visible on load)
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

// Title line mask animation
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
