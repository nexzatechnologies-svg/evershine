document.documentElement.classList.add("js");

(() => {
  const header = document.getElementById("header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const video = document.getElementById("hero-video");
  const introSplash = document.getElementById("intro-splash");
  const introVideo = document.getElementById("intro-video");
  const introSkip = document.getElementById("intro-skip");
  const yearEl = document.getElementById("year");

  // Opening Logo Intro Video -> Auto-Hide on Finish
  if (introSplash && introVideo) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dismissed = false;
    let startGuardTimer = null;
    let maxGuardTimer = null;

    function startHeroVideo() {
      if (!video || prefersReducedMotion) return;
      if (video.preload === "none") {
        video.preload = "auto";
      }
      video.play().catch(() => {});
    }

    function dismissIntro() {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(startGuardTimer);
      clearTimeout(maxGuardTimer);
      introSplash.classList.add("is-hidden");
      document.body.style.overflow = "";
      introVideo.pause();
      startHeroVideo();
      setTimeout(() => {
        introSplash.hidden = true;
      }, 700);
    }

    if (prefersReducedMotion) {
      dismissIntro();
    } else {
      document.body.style.overflow = "hidden";

      introVideo.defaultPlaybackRate = 2.5;
      introVideo.playbackRate = 2.5;

      introVideo.addEventListener("ended", dismissIntro, { once: true });
      introVideo.addEventListener("error", dismissIntro, { once: true });
      introVideo.querySelector("source")?.addEventListener("error", dismissIntro, { once: true });
      introSkip?.addEventListener("click", dismissIntro);

      document.addEventListener(
        "keydown",
        (e) => {
          if (e.key === "Escape" && !dismissed) dismissIntro();
        },
        { once: true }
      );

      // If video fails to start within 4s (slow network / missing file), reveal site cleanly
      startGuardTimer = setTimeout(() => {
        if (introVideo.paused || introVideo.readyState < 2) {
          dismissIntro();
        }
      }, 4000);

      introVideo.addEventListener(
        "playing",
        () => {
          clearTimeout(startGuardTimer);
          introVideo.playbackRate = 2.5;
          startHeroVideo();
          maxGuardTimer = setTimeout(dismissIntro, 4200);
        },
        { once: true }
      );

      const introPlay = introVideo.play();
      if (introPlay !== undefined) {
        introPlay.catch(dismissIntro);
      }
    }
  }

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile Menu Toggle
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      });
    });
  }

  // Sticky Header Shadow & Scroll-Reactive Metallic Shine (passive 60fps)
  const rootStyle = document.documentElement.style;
  let ticking = false;

  function updateScrollEffects() {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 24);
    const shine = (Math.sin(y * 0.009 - 0.75) * 44).toFixed(2);
    rootStyle.setProperty("--scroll-shine", `${shine}%`);
    ticking = false;
  }

  updateScrollEffects();
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    },
    { passive: true }
  );

  // Hero Background Video Optimization
  if (video) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }

  // Progressive Reveal Animation via IntersectionObserver
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Active Navigation Highlight
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link");
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Copy Email to Clipboard
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = value;
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 2000);
    });
  });

  // Quote Form: Direct Mailto + WhatsApp Dispatch (Zero Backend Needed)
  const form = document.getElementById("quote-form");
  const statusEl = document.getElementById("form-status");
  const whatsappBtn = document.getElementById("send-whatsapp");

  function collectInquiry() {
    if (!form) return null;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const company = String(data.get("company") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();
    return { name, company, email, phone, service, message };
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const info = collectInquiry();
    if (!info) return;

    const subject = encodeURIComponent(`Quote Request: ${info.service} — ${info.name}`);
    const body = encodeURIComponent(
      [
        `Name: ${info.name}`,
        `Company: ${info.company || "N/A"}`,
        `Email: ${info.email}`,
        `Phone: ${info.phone}`,
        `Service Required: ${info.service}`,
        "",
        `Details:\n${info.message || "Please contact me regarding surface finishing services."}`
      ].join("\n")
    );

    window.location.href = `mailto:Info@eplating.com?subject=${subject}&body=${body}`;
    if (statusEl) {
      statusEl.textContent = "Opening your email client to send directly to Info@eplating.com...";
    }
  });

  whatsappBtn?.addEventListener("click", () => {
    if (!form) return;
    if (!form.reportValidity()) return;
    const info = collectInquiry();
    if (!info) return;

    const text = encodeURIComponent(
      [
        `Hello Evershine Plating,`,
        `Name: ${info.name}`,
        info.company ? `Company: ${info.company}` : null,
        `Phone: ${info.phone}`,
        `Email: ${info.email}`,
        `Service: ${info.service}`,
        info.message ? `Details: ${info.message}` : null
      ]
        .filter(Boolean)
        .join("\n")
    );

    window.open(`https://wa.me/916235230468?text=${text}`, "_blank", "noopener,noreferrer");
    if (statusEl) {
      statusEl.textContent = "Opening WhatsApp chat with your pre-filled inquiry.";
    }
  });
})();
