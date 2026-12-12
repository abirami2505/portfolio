"use strict";

/* ========= Settings ========= */
const CONTACT_EMAIL = "abiramik2503@gmail.com";
// Optional: paste a Formspree URL here (https://formspree.io/f/xxxxxxx) to send
// messages straight to your inbox. Leave empty to open the visitor's email app instead.
const FORM_ENDPOINT = "";

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========= Pink cursor with trail (mouse users only) ========= */
  const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hasMouse) {
    const dot = document.createElement("div");
    dot.className = "cursor";
    document.body.appendChild(dot);

    const TRAIL = reduceMotion ? 0 : 10;
    const trail = [];
    for (let i = 0; i < TRAIL; i++) {
      const el = document.createElement("div");
      el.className = "cursor-trail";
      const size = Math.max(3, 9 - i * 0.6);
      el.style.width = el.style.height = size + "px";
      el.style.margin = -size / 2 + "px 0 0 " + -size / 2 + "px";
      el.style.opacity = String(0.6 * (1 - i / TRAIL));
      document.body.appendChild(el);
      trail.push({ el, x: 0, y: 0 });
    }

    let mx = -100, my = -100, started = false;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!started) {
        started = true;
        document.body.classList.add("has-cursor");
        trail.forEach((t) => { t.x = mx; t.y = my; });
      }
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    });
    document.addEventListener("mouseover", (e) => {
      dot.classList.toggle("hover", !!e.target.closest("a, button, input, textarea, label"));
    });
    document.addEventListener("mousedown", () => dot.classList.add("down"));
    document.addEventListener("mouseup", () => dot.classList.remove("down"));
    document.documentElement.addEventListener("mouseleave", () => { dot.style.opacity = "0"; });
    document.documentElement.addEventListener("mouseenter", () => { dot.style.opacity = "1"; });

    if (TRAIL) {
      const follow = () => {
        let px = mx, py = my;
        trail.forEach((t) => {
          t.x += (px - t.x) * 0.35;
          t.y += (py - t.y) * 0.35;
          t.el.style.transform = `translate3d(${t.x}px, ${t.y}px, 0)`;
          px = t.x;
          py = t.y;
        });
        requestAnimationFrame(follow);
      };
      follow();
    }
  }

  /* ========= Mobile navigation ========= */
  const nav = document.querySelector(".nav");
  const links = document.getElementById("nav-links");
  const burger = document.getElementById("menu-toggle");
  const ICON_BARS = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const ICON_CLOSE = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  const setMenu = (open) => {
    links.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    burger.innerHTML = open ? ICON_CLOSE : ICON_BARS;
  };
  burger.innerHTML = ICON_BARS;
  burger.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ========= Sticky nav background ========= */
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ========= Highlight the current section in the nav ========= */
  const navAnchors = [...links.querySelectorAll("a")];
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ========= Reveal on scroll ========= */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ========= Contact form ========= */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.className = "form-status" + (type ? " " + type : "");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const name = data.name.trim();
    const email = data.email.trim();
    const message = data.message.trim();

    if (FORM_ENDPOINT) {
      setStatus("Sending...", "");
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, message })
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        setStatus("Thank you! Your message has been sent.", "ok");
      } catch (err) {
        setStatus("Sorry, something went wrong. Please email " + CONTACT_EMAIL + " directly.", "error");
      }
      return;
    }

    // No endpoint set: open the visitor's email app with the message filled in.
    const subject = encodeURIComponent("Portfolio message from " + name);
    const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
    setStatus("Opening your email app. If nothing opens, write to " + CONTACT_EMAIL + ".", "ok");
  });

  /* ========= Footer year ========= */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
