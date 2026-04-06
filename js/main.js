document.addEventListener("DOMContentLoaded", function () {
  // ── HERO — SwiperJS ──
  (function () {
    var section = document.querySelector(".mdl-hero");
    if (!section) return;

    Fancybox.bind(section.querySelectorAll('[data-fancybox="hero"]'), {});

    var slides = section.querySelectorAll(".swiper-slide");
    if (slides.length <= 1) return;

    // Border-grow: activate only when cursor is in the bottom 93%
    section.addEventListener("mousemove", function (e) {
      if (section.classList.contains("scroll-clipped")) {
        section.classList.remove("hover-active");
        return;
      }
      var rect = section.getBoundingClientRect();
      var y = (e.clientY - rect.top) / rect.height;
      section.classList.toggle("hover-active", y > 0.93);
    });
    section.addEventListener("mouseleave", function () {
      section.classList.remove("hover-active");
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

  // ── SLIDES — Unified scroll animation ──
  (function () {
    var hero = document.querySelector(".mdl-hero");
    var state1 = document.querySelector(".seostate1");
    var state2 = document.querySelector(".seostate2");
    var spacer = document.querySelector(".scroll-spacer");
    if (!hero || !state1 || !state2 || !spacer) return;

    // Respect reduced-motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var ticking = false;

    // Mobile cycling elements
    var seolines = document.querySelectorAll(".seoline");
    var headingCont = document.querySelector(".seoheading-cont");
    var progressFill = document.querySelector(".seoprogress-fill");

    // Remap value from [inMin,inMax] → [0,1], clamped
    function remap(value, inMin, inMax) {
      return Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)));
    }

    function update() {
      var scrollY = window.scrollY;
      var maxScroll = spacer.offsetHeight - window.innerHeight;
      var progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      var vh = window.innerHeight;

      // ── Hero clip-path: shrinks from bottom ──
      var bottomPx, sidePx, radiusPx;
      var isMobile = window.innerWidth <= 480;

      if (isMobile) {
        // Mobile: hero exits fast, no side inset/rounding
        if (progress <= 0.30) {
          var t = progress / 0.30;
          bottomPx = t * 0.92 * vh;
        } else {
          var t = (progress - 0.30) / 0.70;
          bottomPx = 0.92 * vh + t * 0.14 * vh;
        }
        sidePx = 0;
        radiusPx = 0;
      } else {
        // Desktop: existing three-phase animation
        if (progress <= 0.5) {
          var t = progress / 0.5;
          bottomPx = t * 0.65 * vh;
          sidePx = t * 32;
          radiusPx = t * 48;
        } else if (progress <= 0.85) {
          var t = (progress - 0.5) / 0.35;
          bottomPx = 0.65 * vh + t * 0.29 * vh;
          sidePx = 32 + t * 16;
          radiusPx = 48 + t * 16;
        } else {
          var t = (progress - 0.85) / 0.15;
          bottomPx = 0.94 * vh + t * (0.12 * vh);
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

      // Disable hover-border-grow when hero is significantly clipped
      hero.classList.toggle("scroll-clipped", progress > 0.1);

      // ── Mask zoom: wave arcs grow from right side ──
      var elW = state1.offsetWidth;
      var elH = state1.offsetHeight;
      var minPct = isMobile ? 700 : 100;
      var basePct = Math.max(minPct, (elH / elW) * 100);

      var maskStart = isMobile ? 0.20 : 0.35;
      var maskEnd = isMobile ? 0.26 : 0.55;
      var maskT = remap(progress, maskStart, maskEnd);
      var maskZoom = basePct + maskT * (basePct * 20);
      var maskVal = maskZoom + "%";
      state1.style.maskSize = maskVal;
      state1.style.webkitMaskSize = maskVal;

      // ── Mobile: animate mask-position toward center during zoom ──
      if (isMobile) {
        var posY = 98 - maskT * 48; // 98% → 50% (center) during zoom
        var posVal = "70% " + posY + "%";
        state1.style.maskPosition = posVal;
        state1.style.webkitMaskPosition = posVal;
      }

      // ── seostate1 opacity fade (dissolves remaining white gaps) ──
      var fadeStart = isMobile ? 0.42 : 0.55;
      var fadeEnd = isMobile ? 0.52 : 0.7;
      var fadeT = remap(progress, fadeStart, fadeEnd);
      state1.style.opacity = 1 - fadeT;
      state1.style.pointerEvents = fadeT >= 1 ? "none" : "";

      // ── seostate2 fade in (text appears during crossfade) ──
      var showStart = isMobile ? 0.52 : 0.5;
      var showEnd = isMobile ? 0.58 : 0.55;
      var showT = remap(progress, showStart, showEnd);
      state2.style.opacity = showT;

      // ── Mobile text cycling + progress bar ──
      if (isMobile && seolines.length) {
        var cycleT = remap(progress, 0.62, 0.95);
        var totalItems = seolines.length + 1; // +1 for headingCont
        var activeIndex = Math.min(totalItems - 1, Math.floor(cycleT * totalItems));

        headingCont.style.opacity = activeIndex === 0 ? 1 : 0;
        for (var i = 0; i < seolines.length; i++) {
          seolines[i].style.opacity = (i + 1) === activeIndex ? 1 : 0;
        }

        if (progressFill) {
          progressFill.style.width = ((activeIndex + 1) / totalItems * 100) + "%";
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
      { passive: true },
    );

    update();
  })();
});
