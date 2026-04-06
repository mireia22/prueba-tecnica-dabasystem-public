document.addEventListener("DOMContentLoaded", function () {
  // ── HERO — SwiperJS ──
  (function () {
    var section = document.querySelector(".mdl-hero");
    if (!section) return;

    Fancybox.bind(section.querySelectorAll('[data-fancybox="hero"]'));

    var slides = section.querySelectorAll(".swiper-slide");
    if (slides.length <= 1) return;

    // Border-grow: activate only when cursor is in the bottom 7% of the hero
    var hoverTicking = false;
    section.addEventListener("mousemove", function (e) {
      if (hoverTicking) return;
      hoverTicking = true;
      requestAnimationFrame(function () {
        hoverTicking = false;
        if (section.classList.contains("scrollclipped")) {
          section.classList.remove("hoveractive");
          return;
        }
        var rect = section.getBoundingClientRect();
        var y = (e.clientY - rect.top) / rect.height;
        section.classList.toggle("hoveractive", y > 0.93);
      });
    });
    section.addEventListener("mouseleave", function () {
      section.classList.remove("hoveractive");
    });

    new Swiper(section.querySelector(".heroswiper"), {
      loop: true,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
      },
      speed: 800,
      effect: "fade",
      fadeEffect: { crossFade: true },
      navigation: {
        prevEl: section.querySelector(".heroprev"),
        nextEl: section.querySelector(".heronext"),
      },
    });
  })();

  // ── SCROLL CONTROLLER — Hero ↔ SEO transition ──
  (function () {
    var hero = document.querySelector(".mdl-hero");
    var seo = document.querySelector(".mdl-seo");
    if (!seo) return;

    var state1 = seo.querySelector(".seostate1");
    var state2 = seo.querySelector(".seostate2");
    var spacer = document.querySelector(".scrollspacer"); // outside .mdl-seo
    if (!hero || !state1 || !state2 || !spacer) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var ticking = false;

    // ── Scroll-progress thresholds ──
    var MASK_ZOOM_START = 0.35;
    var MASK_ZOOM_END = 0.55;
    var STATE1_FADE_START = 0.55;
    var STATE1_FADE_END = 0.7;
    var STATE2_FADE_START = 0.5;
    var STATE2_FADE_END = 0.55;

    var M_MASK_ZOOM_START = 0.2;
    var M_MASK_ZOOM_END = 0.26;
    var M_STATE1_FADE_START = 0.42;
    var M_STATE1_FADE_END = 0.52;
    var M_STATE2_FADE_START = 0.52;
    var M_STATE2_FADE_END = 0.58;
    var M_CYCLE_START = 0.62;
    var M_CYCLE_END = 0.95;

    var seolines = seo.querySelectorAll(".seoline");
    var progressFill = seo.querySelector(".seoprogressfill");

    // Cached layout values (updated on resize)
    var vh, spacerH, state1W, state1H, isMobile;

    function cacheLayout() {
      vh = window.innerHeight;
      spacerH = spacer.offsetHeight;
      state1W = state1.offsetWidth;
      state1H = state1.offsetHeight;
      isMobile = window.innerWidth <= 480;
    }

    cacheLayout();
    window.addEventListener("resize", cacheLayout, { passive: true });

    var prevProgress = -1;

    function remap(value, inMin, inMax) {
      return Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)));
    }

    function update() {
      var maxScroll = spacerH - vh;
      var progress =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;

      // Skip if nothing changed
      if (Math.abs(progress - prevProgress) < 0.0001) {
        ticking = false;
        return;
      }
      prevProgress = progress;

      // ── Hero clip-path: shrinks from bottom ──
      var bottomPx, sidePx, radiusPx, t;

      if (isMobile) {
        if (progress <= 0.3) {
          t = progress / 0.3;
          bottomPx = t * 0.92 * vh;
        } else {
          t = (progress - 0.3) / 0.7;
          bottomPx = 0.92 * vh + t * 0.14 * vh;
        }
        sidePx = 0;
        radiusPx = 0;
      } else {
        if (progress <= 0.5) {
          t = progress / 0.5;
          bottomPx = t * 0.65 * vh;
          sidePx = t * 32;
          radiusPx = t * 48;
        } else if (progress <= 0.85) {
          t = (progress - 0.5) / 0.35;
          bottomPx = 0.65 * vh + t * 0.29 * vh;
          sidePx = 32 + t * 16;
          radiusPx = 48 + t * 16;
        } else {
          t = (progress - 0.85) / 0.15;
          bottomPx = 0.94 * vh + t * 0.12 * vh;
          sidePx = 48;
          radiusPx = 64;
        }
      }

      if (progress <= 0.005) {
        hero.style.clipPath = "";
        hero.style.transform = "";
      } else {
        hero.style.transform = "translateY(-" + bottomPx + "px)";
        hero.style.clipPath =
          "inset(0 " +
          sidePx +
          "px 0 " +
          sidePx +
          "px round 0 0 " +
          radiusPx +
          "px " +
          radiusPx +
          "px)";
      }

      hero.classList.toggle("scrollclipped", progress > 0.1);

      // ── Mask zoom: wave arcs grow from right side ──
      var minPct = isMobile ? 700 : 100;
      var basePct = Math.max(minPct, (state1H / state1W) * 100);

      var maskT = remap(progress, isMobile ? M_MASK_ZOOM_START : MASK_ZOOM_START, isMobile ? M_MASK_ZOOM_END : MASK_ZOOM_END);
      var maskVal = basePct + maskT * (basePct * 20) + "%";
      state1.style.maskSize = maskVal;
      state1.style.webkitMaskSize = maskVal;

      if (isMobile) {
        var posVal = "70% " + (98 - maskT * 48) + "%";
        state1.style.maskPosition = posVal;
        state1.style.webkitMaskPosition = posVal;
      }

      // ── seostate1 opacity fade ──
      var fadeT = remap(
        progress,
        isMobile ? M_STATE1_FADE_START : STATE1_FADE_START,
        isMobile ? M_STATE1_FADE_END : STATE1_FADE_END
      );
      state1.style.opacity = 1 - fadeT;
      state1.style.pointerEvents = fadeT >= 1 ? "none" : "";

      // ── seostate2 fade in ──
      state2.style.opacity = remap(
        progress,
        isMobile ? M_STATE2_FADE_START : STATE2_FADE_START,
        isMobile ? M_STATE2_FADE_END : STATE2_FADE_END
      );

      // ── Mobile text cycling + progress bar ──
      if (isMobile && seolines.length) {
        var cycleT = remap(progress, M_CYCLE_START, M_CYCLE_END);
        var activeIndex = Math.min(
          seolines.length - 1,
          Math.floor(cycleT * seolines.length)
        );

        for (var i = 0; i < seolines.length; i++) {
          seolines[i].style.opacity = i === activeIndex ? 1 : 0;
        }

        if (progressFill) {
          progressFill.style.width =
            ((activeIndex + 1) / seolines.length) * 100 + "%";
        }
      }

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    update();
  })();
});
