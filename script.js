(function () {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  const swatches = document.querySelectorAll(".swatch");
  let autoLight = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    icon.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function setAccent(accent) {
    root.setAttribute("data-accent", accent);
    localStorage.setItem("portfolio-accent", accent);
    swatches.forEach((s) => {
      s.classList.toggle("active", s.dataset.accent === accent);
    });
    if (accent === "white") {
      if (root.getAttribute("data-theme") !== "light") autoLight = true;
      setTheme("light");
    } else if (autoLight) {
      autoLight = false;
      setTheme("dark");
    }
  }

  const savedTheme = localStorage.getItem("portfolio-theme");
  const savedAccent = localStorage.getItem("portfolio-accent");
  setTheme(savedTheme || "dark");
  setAccent(savedAccent || "purple");

  toggleBtn.addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    autoLight = false;
    setTheme(current === "dark" ? "light" : "dark");
  });

  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      setAccent(btn.dataset.accent);
    });
  });

  // Project filter pills
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        const cats = card.dataset.category.split(" ");
        if (filter === "all" || cats.includes(filter)) {
          card.classList.remove("hidden");
          card.classList.add("visible");
          card.style.animation = "none";
          void card.offsetWidth;
          card.style.animation = "";
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  // Scroll reveal animation
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Typed role line
  const typedEl = document.getElementById("typed");
  if (typedEl) {
    const roles = ["AI/ML systems.", "Vision-Language Models.", "Android apps.", "FastAPI backends.", "brands that grow."];
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      let r = 0, i = 0, deleting = false;
      const tick = () => {
        const word = roles[r];
        typedEl.textContent = word.slice(0, i);
        let delay = deleting ? 35 : 75;
        if (!deleting && i === word.length) { deleting = true; delay = 1500; }
        else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
        else { i += deleting ? -1 : 1; }
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  // Scroll progress bar + active nav link
  const bar = document.querySelector(".scroll-progress");
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= 120) current = s.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Cursor glow + card spotlight
  const glow = document.querySelector(".cursor-glow");
  if (glow && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", (e) => {
      glow.classList.add("on");
      glow.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("on"));
  }
  document.querySelectorAll(".card, .stat-card").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const b = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - b.left + "px");
      el.style.setProperty("--my", e.clientY - b.top + "px");
    });
  });

  // 3D tilt on hero photo
  const tilt = document.querySelector("[data-tilt]");
  if (tilt && !reduceMotion) {
    tilt.addEventListener("pointermove", (e) => {
      const b = tilt.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      tilt.style.transform = "rotateY(" + x * 14 + "deg) rotateX(" + -y * 14 + "deg)";
    });
    tilt.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }

  // Count-up stats
  const counters = document.querySelectorAll("[data-count]");
  function runCount(el) {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const comma = el.dataset.comma === "1";
    const fmt = (v) => {
      const s = dec ? v.toFixed(dec) : Math.round(v).toString();
      return (comma ? Number(s).toLocaleString("en-US") : s) + suffix;
    };
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  // Gallery parallax + lightbox
  const gItems = document.querySelectorAll(".gallery-item");
  if (!reduceMotion) {
    window.addEventListener("scroll", () => {
      gItems.forEach((g) => {
        const b = g.getBoundingClientRect();
        const off = (b.top + b.height / 2 - window.innerHeight / 2) / window.innerHeight;
        g.querySelector("img").style.objectPosition = "50% " + (50 + off * 18) + "%";
      });
    }, { passive: true });
  }
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  function closeLb() {
    lb.classList.remove("open");
    setTimeout(() => { lb.hidden = true; }, 250);
  }
  gItems.forEach((g) => g.addEventListener("click", () => {
    const img = g.querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
  }));
  lb.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

  // Magnetic buttons
  if (!reduceMotion) {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const b = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + (e.clientX - b.left - b.width / 2) * 0.12 + "px," + (e.clientY - b.top - b.height / 2) * 0.25 + "px)";
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }
})();
