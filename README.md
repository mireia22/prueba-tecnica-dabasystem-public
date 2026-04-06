# World Trade Center Barcelona — Landing Page

A single-page landing built as a technical test for **Dabasystem**. The page recreates a scroll-driven hero-to-content transition inspired by the [WTC Barcelona](https://www.wtcbarcelona.com/) website.

---

## How it works

The page has two fixed, full-screen layers stacked on top of each other. As the user scrolls, JavaScript reads the scroll position and animates the transition between them.

### Layer 1 — Hero (`mdl-hero`)

A full-viewport image carousel (SwiperJS) with:

- **Fade transitions** between two slides on a 5-second loop.
- **Lightbox** on click (Fancybox).
- **Hover interaction** (desktop only): when the cursor enters the bottom 7% of the hero, the image crops inward with rounded corners (`clip-path: inset(...)`).
- **Scroll animation**: as the user scrolls, the hero slides up and shrinks via `transform: translateY()` and `clip-path`, eventually disappearing off-screen.

### Layer 2 — SEO section (`mdl-seo`)

Sits behind the hero. Contains two sub-states:

- **State 1** (`seostate1`): White background with the heading "World Trade Center Barcelona". An SVG mask with arc-shaped cutouts reveals a background video (the sea) through the white layer. As the user scrolls, the mask zooms in — the arcs grow and the video becomes more visible, creating a wave-reveal effect. Then this state fades out.

- **State 2** (`seostate2`): Full-screen video background with overlaid text: "Impulsem el futur dels espais de treball..." and a CTA button. Fades in as State 1 fades out.

### The scroll spacer

A tall invisible `div` (`scrollspacer`, 270–300vh depending on breakpoint) creates the scroll distance needed to drive the animations. The actual content layers are `position: fixed`, so they don't move with the document — only the scroll progress value (`scrollY / maxScroll`) changes, and JavaScript maps that 0→1 progress to every animation parameter.

### Mobile adaptations (<=480px)

- Hero loses the hover border-grow effect and navigation arrows.
- The SVG mask starts much larger (700% vs 100%) and animates its position upward during zoom.
- State 2 text cycles through 4 lines one at a time, with a progress bar underneath.
- Reduced scroll spacer height (270vh) for a faster overall animation.

---

## Project structure

```
├── index.html                  # Single HTML page
├── css/
│   └── style.css               # Compiled CSS (do not edit directly)
├── less/
│   ├── style.less              # Main entry — imports all partials
│   ├── funciones.less          # Variables (colors, fonts, breakpoints) and mixins
│   ├── general.less            # Reset, body defaults, scroll spacer
│   ├── hero.less               # Hero module styles
│   └── seo.less                # SEO module styles (mask, states, responsive)
├── js/
│   └── main.js                 # All JS: Swiper init + scroll controller
├── media/
│   ├── hero01.jpg, hero02.jpg  # Hero carousel images
│   ├── seabg.mp4               # Background video (sea)
│   └── seomask.svg             # SVG mask reference
├── package.json
└── less-watch-compiler.config.json
```

---

## Setup

```bash
npm install
```

### Build CSS

```bash
npm run build
```

This runs `lessc less/style.less css/style.css`.

### Watch for changes (development)

```bash
npm run watch
```

Auto-recompiles CSS when any `.less` file changes.

### View the page

Open `index.html` in a browser. No server required — all dependencies (SwiperJS, Fancybox) load from CDN.

---

## External dependencies (loaded via CDN)

| Library | Version | Purpose |
|---------|---------|---------|
| [SwiperJS](https://swiperjs.com/) | 11 | Hero image carousel with fade effect |
| [Fancybox](https://fancyapps.com/fancybox/) | 5.0 | Lightbox for hero images |
| [Montserrat](https://fonts.google.com/specimen/Montserrat) | — | Primary font (body, headings) |
| [ABeeZee](https://fonts.google.com/specimen/ABeeZee) | — | Secondary font (SEO title) |

---

## Key implementation details

### Scroll animation engine (`js/main.js`)

- Uses `requestAnimationFrame` for smooth 60fps updates.
- All animations are driven by a single `progress` value (0 to 1) derived from scroll position.
- The `remap(value, min, max)` utility maps progress sub-ranges to 0→1 for individual animations.
- Layout values (viewport height, element dimensions) are cached and updated on resize.
- Skips frames where progress hasn't meaningfully changed (`< 0.0001` delta).
- Respects `prefers-reduced-motion: reduce` — disables all scroll animations.

### SVG mask technique (`less/seo.less`)

- The mask is an inline SVG data URI with a white rectangle (opaque) and black arc paths (transparent).
- `mask-mode: luminance` — white = visible, black = see-through to video.
- Scroll JS dynamically scales `mask-size` from the base value up to ~20x, creating the wave-reveal zoom effect.
- On mobile, `mask-position` is also animated to shift the arcs upward during the zoom.

### CSS architecture

- LESS with a 10px root (`html { font-size: 62.5% }`) — all `rem` values are intuitive (1.6rem = 16px).
- Reusable mixins: `.flexcenter()`, `.absolutefill()`, `.cta()`, `.hover-border-grow()`, `.text-roll()`.
- Two breakpoints: tablet (768px) and mobile (480px).

---

## Browser support

Tested on modern browsers (Chrome, Safari, Firefox). Requires support for:

- CSS `mask-image` / `-webkit-mask-image`
- CSS `clip-path: inset()`
- `requestAnimationFrame`
- `matchMedia`
