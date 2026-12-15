/* =========================================================
   ROYAL PAINTER : site script
   Smooth scroll, scroll animations, sliders, gallery, form
   ========================================================= */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "919929981302"; // country code + number, digits only

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduced;

  // Without GSAP (or when the visitor prefers less motion) show everything at once.
  if (!animate) root.classList.remove("anim");
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Smooth scrolling (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(target) {
    // Lenis already respects the page's scroll-padding-top (see style.css).
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      var y = target === 0 ? 0 : target.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    }
  }

  /* ---------- Anchor links + mobile menu ---------- */
  var menu = $("#mainMenu");
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id.length < 2) return;
      var target = $(id);
      if (!target) return;
      e.preventDefault();
      if (menu && menu.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
      scrollToTarget(id === "#home" ? 0 : target);
    });
  });

  /* ---------- Navbar, progress bar, back to top ---------- */
  var nav = $("#siteNav");
  var bar = $("#scrollProgress");
  var toTop = $("#toTop");
  var waBtn = $(".float-wa");
  var lastY = 0;

  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    var max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    nav.classList.toggle("scrolled", y > 40);
    var menuOpen = menu && menu.classList.contains("show");
    nav.classList.toggle("nav-hidden", !menuOpen && y > 600 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove("nav-hidden");
    lastY = y;

    if (toTop) toTop.classList.toggle("show", y > 800);
    if (waBtn) waBtn.classList.toggle("show", y > window.innerHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", function () { scrollToTarget(0); });

  // Give the collapsed mobile menu a solid bar.
  if (menu) {
    menu.addEventListener("show.bs.collapse", function () { nav.classList.add("scrolled"); });
    menu.addEventListener("hidden.bs.collapse", onScroll);
  }

  /* ---------- Active link while scrolling ---------- */
  var navLinks = $$(".site-nav .nav-link");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navLinks.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["home", "about", "services", "process", "gallery", "testimonials", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- Sliders ---------- */
  if (window.Swiper) {
    new Swiper(".hero-swiper", {
      effect: "fade",
      fadeEffect: { crossFade: true },
      loop: true,
      speed: 1400,
      allowTouchMove: true,
      autoplay: reduced ? false : { delay: 7000, disableOnInteraction: false },
      pagination: { el: ".hero-pagination", clickable: true },
      navigation: { nextEl: ".hero-next", prevEl: ".hero-prev" }
    });

    new Swiper(".testi-swiper", {
      slidesPerView: 1,
      spaceBetween: 24,
      rewind: true,
      speed: 800,
      grabCursor: true,
      autoplay: reduced ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: ".testi-pagination", clickable: true },
      breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }
    });
  }

  /* ---------- Counters ---------- */
  function setCount(el, value) {
    el.textContent = Math.round(value) + (el.dataset.suffix || "");
  }
  var counters = $$("[data-count]");
  if (animate) {
    counters.forEach(function (el) {
      var obj = { v: 0 };
      gsap.to(obj, {
        v: parseFloat(el.dataset.count),
        duration: 2.2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: function () { setCount(el, obj.v); }
      });
    });
  } else {
    counters.forEach(function (el) { setCount(el, parseFloat(el.dataset.count)); });
  }

  /* ---------- Loader + hero intro ---------- */
  var loader = $("#loader");
  var started = false;
  document.body.classList.add("is-loading");

  function heroIntro() {
    if (!animate) return;
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.fromTo(".site-nav", { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
      .fromTo(".hero-anim:first-child", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.1)
      .fromTo(".hero-title .line > span", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.12 }, 0.2)
      .fromTo(".hero-content .hero-anim:not(:first-child)", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.12 }, 0.7)
      .fromTo(".hero-bottom, .scroll-cue", { opacity: 0 }, { opacity: 1, duration: 1 }, 1.1);
  }

  function start() {
    if (started) return;
    started = true;
    if (loader) loader.classList.add("done");
    document.body.classList.remove("is-loading");
    heroIntro();
    if (hasGsap) ScrollTrigger.refresh();
  }
  window.addEventListener("load", function () { setTimeout(start, 350); });
  setTimeout(start, 3000); // never keep visitors waiting on a slow image

  /* ---------- Scroll animations ---------- */
  if (animate) {
    // Hero: content drifts up and fades, background sinks as you scroll past.
    gsap.to(".hero-content", {
      yPercent: -18, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero-swiper", {
      yPercent: 20, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    // Text and blocks fade up.
    $$(".reveal").forEach(function (el) {
      gsap.fromTo(el, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });

    // Groups come in one after another.
    $$(".reveal-stagger").forEach(function (group) {
      gsap.fromTo(group.children, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.12,
        scrollTrigger: { trigger: group, start: "top 85%" }
      });
    });

    // Images wipe in from the bottom.
    $$(".reveal-img").forEach(function (el) {
      var img = el.querySelector("img");
      gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
      if (img) {
        gsap.fromTo(img, { scale: 1.3 }, {
          scale: 1, duration: 1.8, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" }
        });
      }
    });

    // Parallax images.
    $$("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: 0 }, {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    $$("[data-parallax-bg]").forEach(function (bg) {
      gsap.fromTo(bg, { yPercent: -12 }, {
        yPercent: 12, ease: "none",
        scrollTrigger: { trigger: bg.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // Process line draws as you scroll.
    var mm = gsap.matchMedia();
    mm.add("(min-width: 992px)", function () {
      gsap.fromTo("#processLine", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: ".process-wrap", start: "top 75%", end: "bottom 55%", scrub: true }
      });
    });
    mm.add("(max-width: 991.98px)", function () {
      gsap.fromTo("#processLine", { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: ".process-wrap", start: "top 75%", end: "bottom 60%", scrub: true }
      });
    });

    // Recalculate positions once lazy images arrive.
    $$("img[loading='lazy']").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", function () { ScrollTrigger.refresh(); }, { once: true });
    });
  } else {
    var line = $("#processLine");
    if (line) line.style.transform = "none";
  }

  /* ---------- Service card glow follows the mouse ---------- */
  $$(".service-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var items = $$(".g-item");
  var lb = $("#lightbox");
  if (lb && items.length) {
    var lbImg = $("img", lb);
    var lbCap = $("figcaption", lb);
    var current = 0;
    var lastFocus = null;

    var show = function (i) {
      current = (i + items.length) % items.length;
      var img = $("img", items[current]);
      var cap = $("figcaption", items[current]);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = cap ? cap.lastChild.textContent.trim() : "";
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lb.hidden = false;
      requestAnimationFrame(function () { lb.classList.add("open"); });
      if (lenis) lenis.stop();
      document.body.style.overflow = "hidden";
      $(".lb-close", lb).focus();
    };
    var close = function () {
      lb.classList.remove("open");
      setTimeout(function () { lb.hidden = true; }, 350);
      if (lenis) lenis.start();
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };

    items.forEach(function (item, i) {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", "Open image: " + ($("img", item).alt || "gallery image"));
      item.addEventListener("click", function () { open(i); });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
      });
    });
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { show(current - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* ---------- Quote form: opens WhatsApp with the details ---------- */
  var form = $("#quoteForm");
  if (form) {
    var err = $("#formError");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var digits = phone.replace(/\D/g, "");
      form.name.classList.toggle("invalid", !name);
      form.phone.classList.toggle("invalid", digits.length < 10);
      if (!name || digits.length < 10) {
        err.textContent = !name ? "Please enter your name." : "Please enter a valid phone number.";
        return;
      }
      err.textContent = "";
      var text =
        "Hello Royal Painter, I'd like a free quote.\n\n" +
        "Name: " + name + "\n" +
        "Phone: " + phone + "\n" +
        "Service: " + form.service.value +
        (form.message.value.trim() ? "\nDetails: " + form.message.value.trim() : "");
      window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
  }

  /* ---------- Footer year ---------- */
  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
