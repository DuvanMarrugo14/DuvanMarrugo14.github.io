const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function startNetwork() {
  const canvas = document.getElementById("network");
  const ctx = canvas.getContext("2d");
  const mouse = { x: -1e4, y: -1e4 };
  let points = [];
  let width = 0;
  let height = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(110, Math.floor((width * height) / 14000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    for (const p of points) {
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 180) {
        p.vx += (dx / d) * 0.02;
        p.vy += (dy / d) * 0.02;
      }
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.x += p.vx + (Math.random() - 0.5) * 0.05;
      p.y += p.vy + (Math.random() - 0.5) * 0.05;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i];
        const b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(57, 255, 20, ${0.35 * (1 - d / 140)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (const p of points) {
      const near = Math.hypot(mouse.x - p.x, mouse.y - p.y) < 180;
      ctx.fillStyle = near ? "#c6ff00" : "#39ff14";
      ctx.shadowColor = "#39ff14";
      ctx.shadowBlur = near ? 12 : 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, near ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(frame);
  }

  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => {
    mouse.x = mouse.y = -1e4;
  });
  window.addEventListener("resize", resize);
  resize();
  if (!reduceMotion) requestAnimationFrame(frame);
}

function startTyping() {
  const target = document.getElementById("typed");
  const phrases = [
    "robot learning from demonstrations",
    "vision-language-action policies",
    "simulation in MuJoCo and Isaac Sim",
    "VR teleoperation for robot datasets",
    "LLM services, RAG and MCP tools",
    "evaluating real work with local LLMs",
    "computer vision, OCR and NLP",
  ];
  let phrase = 0;
  let chars = 0;
  let deleting = false;
  if (reduceMotion) {
    target.textContent = phrases[0];
    return;
  }
  function tick() {
    const text = phrases[phrase];
    chars += deleting ? -1 : 1;
    target.textContent = text.slice(0, chars);
    let delay = deleting ? 28 : 55;
    if (!deleting && chars === text.length) {
      deleting = true;
      delay = 1700;
    } else if (deleting && chars === 0) {
      deleting = false;
      phrase = (phrase + 1) % phrases.length;
      delay = 350;
    }
    setTimeout(tick, delay);
  }
  tick();
}

function countUp(el) {
  const to = Number(el.dataset.to);
  const start = performance.now();
  const duration = 1400;
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function typeGoals(pre) {
  const lines = JSON.parse(pre.dataset.lines);
  pre.textContent = "";
  let line = 0;
  let chars = 0;
  let current = null;
  function tick() {
    if (line >= lines.length) {
      const prompt = document.createElement("span");
      prompt.className = "cmd";
      prompt.textContent = "$ ";
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      pre.append(prompt, cursor);
      return;
    }
    if (!current) {
      current = document.createElement("span");
      if (lines[line].startsWith("$")) current.className = "cmd";
      pre.append(current);
    }
    chars++;
    current.textContent = lines[line].slice(0, chars);
    if (chars >= lines[line].length) {
      pre.append("\n");
      line++;
      chars = 0;
      current = null;
      setTimeout(tick, 380);
    } else {
      setTimeout(tick, lines[line].startsWith("$") ? 60 : 22);
    }
  }
  if (reduceMotion) {
    pre.textContent = lines.join("\n");
    return;
  }
  tick();
}

function startReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.add("visible");
        el.querySelectorAll(".count").forEach(countUp);
        if (el.classList.contains("count")) countUp(el);
        const goals = el.querySelector("#goals-text");
        if (goals) typeGoals(goals);
        observer.unobserve(el);
      }
    },
    { threshold: 0.2 }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 90}ms`;
    observer.observe(el);
  });
}

function startScrollEffects() {
  const fill = document.querySelector(".progress-fill");
  const bot = document.querySelector(".progress-bot");
  const nav = document.querySelector(".nav");
  const timeline = document.querySelector(".timeline");
  const steps = [...document.querySelectorAll(".step")];
  const links = [...document.querySelectorAll(".nav nav a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    fill.style.width = `${progress * 100}%`;
    bot.style.left = `${progress * 100}%`;
    nav.classList.toggle("solid", window.scrollY > 40);

    const box = timeline.getBoundingClientRect();
    const reach = window.innerHeight * 0.65 - box.top;
    const ratio = Math.max(0, Math.min(1, reach / box.height));
    timeline.style.setProperty("--fill", `${ratio * 100}%`);
    for (const step of steps) {
      const top = step.getBoundingClientRect().top - box.top + 20;
      step.classList.toggle("lit", reach >= top);
    }

    let active = -1;
    sections.forEach((s, i) => {
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) active = i;
    });
    links.forEach((a, i) => a.classList.toggle("active", i === active));
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function startTimeline() {
  document.querySelectorAll(".step-head").forEach((head) => {
    head.addEventListener("click", () => {
      const step = head.parentElement;
      const body = step.querySelector(".step-body");
      const open = head.getAttribute("aria-expanded") === "true";
      head.setAttribute("aria-expanded", String(!open));
      step.classList.toggle("open", !open);
      body.style.maxHeight = open ? "0px" : `${body.scrollHeight}px`;
    });
  });
}

function startInterests() {
  document.querySelectorAll(".interest").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - r.left}px`);
      card.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
    card.addEventListener("click", () => card.classList.toggle("open"));
  });
}

function startProjects() {
  if (reduceMotion) return;
  document.querySelectorAll(".project").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function startFilters() {
  const buttons = document.querySelectorAll(".filter");
  const pubs = document.querySelectorAll(".pub");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.toggle("active", b === button));
      const tag = button.dataset.filter;
      pubs.forEach((pub) => {
        const show = tag === "all" || pub.dataset.tags.split(" ").includes(tag);
        pub.classList.toggle("hidden", !show);
        if (show) pub.classList.add("visible");
      });
    });
  });
}

function startMarquee() {
  document.querySelectorAll(".track").forEach((track) => {
    track.innerHTML += track.innerHTML;
  });
}

function startStats() {
  const buttons = document.querySelectorAll(".stat[data-panel]");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      buttons.forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        document.getElementById(b.dataset.panel).style.maxHeight = "0px";
      });
      if (!open) {
        const panel = document.getElementById(button.dataset.panel);
        button.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });
}

startNetwork();
startTyping();
startMarquee();
startReveals();
startScrollEffects();
startTimeline();
startInterests();
startProjects();
startFilters();
startStats();
