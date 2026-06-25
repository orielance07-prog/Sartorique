/* ============================================================
   SARTORIQUE — cinematic engine
   Lenis smooth scroll + GSAP ScrollTrigger + custom cursor
   ============================================================ */
gsap.registerPlugin(ScrollTrigger);

const isTouch = matchMedia("(hover: none)").matches;

/* ---------- Lenis ---------- */
const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------- Preloader ---------- */
const preloader = document.getElementById("preloader");
const preCount = document.getElementById("preCount");
lenis.stop();

const counter = { v: 0 };
gsap.to(counter, {
  v: 100, duration: 1.9, ease: "power2.inOut",
  onUpdate: () => (preCount.textContent = String(Math.round(counter.v)).padStart(2, "0")),
  onComplete: introOut,
});

function introOut() {
  const tl = gsap.timeline();
  tl.to(".preloader-inner", { opacity: 0, y: -30, duration: 0.6, ease: "power3.in" })
    .to(preloader, { yPercent: -100, duration: 1, ease: "power4.inOut" }, "-=0.1")
    .add(heroIn, "-=0.55")
    .set(preloader, { display: "none" });
}

function heroIn() {
  lenis.start();
  gsap.to(".hero-title .word", {
    y: 0, duration: 1.4, ease: "power4.out", stagger: 0.14,
  });
  gsap.to(".hero-copy .reveal-up, .hero-foot", {
    opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.4,
  });
}
gsap.set(".hero-foot", { opacity: 0 });

/* ---------- Custom cursor (magnetic brass) ---------- */
const cursor = document.getElementById("cursor");
const cursorLabel = document.getElementById("cursorLabel");
if (!isTouch) {
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const target = { ...pos };
  addEventListener("mousemove", (e) => { target.x = e.clientX; target.y = e.clientY; });
  gsap.ticker.add(() => {
    pos.x += (target.x - pos.x) * 0.18;
    pos.y += (target.y - pos.y) * 0.18;
    cursor.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%,-50%)`;
    cursorLabel.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%,-50%)`;
  });
  document.querySelectorAll("a, [data-hover]").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });
  document.querySelectorAll("[data-hover-label]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursor.classList.add("is-media");
      cursorLabel.textContent = el.dataset.hoverLabel;
      cursorLabel.classList.add("on");
    });
    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-media");
      cursorLabel.classList.remove("on");
    });
  });
}

/* ---------- Hero parallax out ---------- */
gsap.to(".hero-video", {
  scale: 1.18, yPercent: 8, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
});
gsap.to(".hero-copy", {
  yPercent: -28, opacity: 0, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "75% top", scrub: true },
});

/* ---------- Marquee ---------- */
gsap.to("#marqueeTrack", {
  xPercent: -50, ease: "none",
  scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: 0.6 },
});

/* ---------- Manifesto word-by-word ---------- */
const manifesto = document.getElementById("manifesto");
manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w">${w}</span>`).join(" ");
const words = manifesto.querySelectorAll(".w");
ScrollTrigger.create({
  trigger: ".manifesto", start: "top 75%", end: "bottom 55%", scrub: true,
  onUpdate: (self) => {
    const n = Math.floor(self.progress * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i <= n));
  },
});

/* ---------- Collection — horizontal scroll ---------- */
const track = document.getElementById("colTrack");
const colIndex = document.getElementById("colIndex");
const cards = track.querySelectorAll(".card");
const getScroll = () => track.scrollWidth - innerWidth;

gsap.to(track, {
  x: () => -getScroll(), ease: "none",
  scrollTrigger: {
    trigger: ".collection", start: "top top",
    end: () => "+=" + getScroll(),
    pin: ".collection-pin", scrub: 0.8, invalidateOnRefresh: true,
    onUpdate: (self) => {
      const i = Math.min(cards.length, Math.max(1, Math.ceil(self.progress * cards.length)));
      colIndex.textContent = `0${i} / 0${cards.length}`;
    },
  },
});
/* subtle per-card parallax inside images */
cards.forEach((card) => {
  const img = card.querySelector("img");
  gsap.fromTo(img, { xPercent: -6 }, {
    xPercent: 6, ease: "none",
    scrollTrigger: {
      trigger: ".collection", start: "top top",
      end: () => "+=" + getScroll(), scrub: true,
    },
  });
});

/* ---------- Editorial ---------- */
gsap.to(".editorial-media img", {
  scale: 1, ease: "none",
  scrollTrigger: { trigger: ".editorial", start: "top bottom", end: "bottom top", scrub: true },
});
gsap.to(".editorial-title .word", {
  y: 0, duration: 1.2, ease: "power4.out", stagger: 0.12,
  scrollTrigger: { trigger: ".editorial", start: "top 62%" },
});
gsap.to(".editorial-caption", {
  opacity: 1, y: 0, duration: 1, ease: "power3.out",
  scrollTrigger: { trigger: ".editorial", start: "top 45%" },
});
/* cursor-driven parallax on the editorial image */
if (!isTouch) {
  const media = document.querySelector(".editorial-media img");
  document.querySelector(".editorial").addEventListener("mousemove", (e) => {
    const dx = (e.clientX / innerWidth - 0.5) * 2;
    const dy = (e.clientY / innerHeight - 0.5) * 2;
    gsap.to(media, { x: dx * 18, y: dy * 12, duration: 1.2, ease: "power3.out" });
  });
}

/* ---------- The Piece — sticky zoom + step reveals ---------- */
gsap.to("#pieceImg", {
  scale: 1, ease: "none",
  scrollTrigger: { trigger: ".piece", start: "top top", end: "bottom bottom", scrub: 0.6 },
});
document.querySelectorAll(".piece-details [data-step]").forEach((p, i, all) => {
  ScrollTrigger.create({
    trigger: ".piece",
    start: () => `${15 + (i * 60) / all.length}% top`,
    onEnter: () => gsap.to(p, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }),
    onLeaveBack: () => gsap.to(p, { opacity: 0.15, y: 14, duration: 0.5 }),
  });
});

/* ---------- Lookbook — scroll parallax + cursor drift ---------- */
document.querySelectorAll(".look").forEach((fig) => {
  const depth = parseFloat(fig.dataset.depth || 0.08);
  gsap.fromTo(fig, { y: depth * 600 }, {
    y: depth * -600, ease: "none",
    scrollTrigger: { trigger: ".lookbook", start: "top bottom", end: "bottom top", scrub: true },
  });
});
if (!isTouch) {
  const grid = document.getElementById("lookGrid");
  grid.addEventListener("mousemove", (e) => {
    const dx = (e.clientX / innerWidth - 0.5) * 2;
    grid.querySelectorAll(".look img").forEach((img, i) => {
      gsap.to(img, { x: dx * (8 + i * 5), duration: 1.4, ease: "power3.out" });
    });
  });
}

/* ---------- Generic reveals + outro ---------- */
document.querySelectorAll(".manifesto ~ * .reveal-up, .lookbook .reveal-up, .outro .reveal-up")
  .forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
gsap.to(".outro-title .word", {
  y: 0, duration: 1.4, ease: "power4.out",
  scrollTrigger: { trigger: ".outro", start: "top 70%" },
});

/* ---------- Video fallback (kung hindi mag-load ang stock video) ---------- */
const video = document.querySelector(".hero-video");
video.addEventListener("error", useFallback, true);
setTimeout(() => { if (video.readyState < 2) useFallback(); }, 5000);
function useFallback() {
  if (video.dataset.fb) return;
  video.dataset.fb = "1";
  video.removeAttribute("autoplay");
  video.style.display = "none";
  const img = document.createElement("img");
  img.src = video.getAttribute("poster");
  img.className = "hero-video";
  img.style.animation = "kenburns 18s ease-in-out infinite alternate";
  document.querySelector(".hero-media").prepend(img);
  const style = document.createElement("style");
  style.textContent = "@keyframes kenburns{from{transform:scale(1.06)}to{transform:scale(1.18) translateY(-2%)}}";
  document.head.appendChild(style);
}
