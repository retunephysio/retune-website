# retune-website

The website for **retunephysio.com.au**: the home page plus the Learn section.

- `index.html`: the whole page (markup only).
- `css/tokens.css`: design tokens (colours, fonts, shadow), light and dark.
- `css/base.css`: layout and component styles.
- `css/features.css`: phone demo states, cue builder, timeline line.
- `css/motion.css`: hover states, press states and the starting state for scroll reveals.
- `js/boot.js`: runs first; only allows content to be hidden for animation when it is safe to.
- `js/motion.js`: GSAP + ScrollTrigger animation.
- `js/main.js`: the cue builder and the "Copy email address" button (both work without animation).
- `vendor/`: self-hosted GSAP (see `vendor/README.md`).
- `netlify.toml`: Netlify settings (no build step, security headers).
- `css/article.css`: Learn pages.
- `content/learn/*.html`: Learn articles (a JSON meta block, then the body). Source of truth for articles.
- `tools/build-learn.mjs`: builds `learn/` and `sitemap.xml` from `content/learn/`. Run `node tools/build-learn.mjs` and commit the output (Netlify still has no build step).
- `robots.txt`, `sitemap.xml`, `404.html`, `img/og.png` (share image), `img/logo.png`.

## App pictures
`img/app/` holds real screens from the app (light, and `-dark` for dark mode), the physio summary page and the tab icons. They are drawn from the app's own code with made-up data (Wed 13 January 2027). Never use a real person's screen. When the app's look changes, remake them, check the hero phone in `index.html` still matches, and update the words next to them.

Anything not yet in the version pilot testers have carries a "Coming in January" tag (`class="soon"`). Take the tags off once 1.0.7 is live on the pilot track: `grep -rn "in January" index.html content/`. Don't claim a feature before people have it.

## How it goes live
Netlify watches this repository. Every change pushed to `main` is published to retunephysio.com.au automatically.

## Motion rules
- Only opacity and transform are animated. One easing (`power2.out`), one travel distance (24 px).
- With JavaScript off, a failed script, or "reduce motion" switched on, the page shows all content with no animation.
- Hover effects are CSS transitions and only apply on devices with a mouse.

## Rules
- Learn articles: general research only, every claim sourced, calls to action describe Retune as a habit tool (never treating or monitoring a condition; see `claude/tga-assessment.md` in the Claude Project). The byline says "Reviewed by" only after Adam's clinical review (`reviewedBy`, `reviewedOn`).
- Marketing copy must follow AHPRA advertising rules: no testimonials, no unproven outcome claims, clear terms on any offer.
- Never commit passwords, API keys or any patient data.
