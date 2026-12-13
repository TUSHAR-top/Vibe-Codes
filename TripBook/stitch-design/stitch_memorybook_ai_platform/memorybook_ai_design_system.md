---
name: "MemoryBook AI — Aurora Editorial Design System"
description: "A luxury AI-first travel photobook design system blending frosted VisionOS glassmorphism, deep royal blue and aurora gradients, and editorial magazine typography."
---

## Overview

MemoryBook AI is an AI-powered travel photobook platform that transforms raw vacation photos into heirloom coffee-table books. The interface evokes the feeling of a 2027 luxury travel brand designed with Apple-grade spatial clarity, Canva-level creative fluidity, and National Geographic editorial warmth.

The design language pairs **frosted glassmorphism** (20–40px backdrop blurs, translucent floating cards, luminous hairline borders) with **cinematic travel photography** and **aurora mesh gradients** (Deep Royal Blue `#2563EB` → Purple `#7C3AED` → Cyan `#06B6D4`). Both **Light Mode** (`#F8FAFC` gallery canvas) and **Dark Mode** (`#050816` deep cosmos navy, never pure `#000000`) are first-class citizens, with Dark Mode serving as the signature atmospheric showcase for the Landing Page and immersive Book Editor.

## Colors

Brand colors are preserved verbatim at the top level for aurora gradients, accents, and hero highlights, while semantic `light:` and `dark:` roles guarantee WCAG AA contrast (≥ 4.5:1) across all text, buttons, and glass surfaces.

- **Royal Blue (`#2563EB`):** Brand anchor, primary CTAs, and active focus rings.
- **Electric Purple (`#7C3AED`):** AI magic moments, smart layout badges, and aurora gradient midpoints.
- **Aurora Cyan (`#06B6D4`):** Interactive highlights, live progress indicators, and destination accents.
- **Abyssal Navy (`#050816`):** Deep dark-mode canvas that prevents halation and makes photography glow.
- **Cloud White (`#F8FAFC`):** Crisp gallery-grade light-mode canvas.

```yaml
colors:
  royal-blue: "#2563EB"
  electric-purple: "#7C3AED"
  aurora-cyan: "#06B6D4"
  abyssal-navy: "#050816"
  cloud-white: "#F8FAFC"
  success: "#10B981"
  warning: "#F59E0B"
  light:
    primary: "#004AC6"
    on-primary: "#FFFFFF"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#712AE2"
    on-secondary: "#FFFFFF"
    secondary-container: "#8A4CFC"
    on-secondary-container: "#FFFBFF"
    tertiary: "#005E6E"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00788C"
    on-tertiary-container: "#D7F6FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAFC"
    on-background: "#171B2A"
    surface: "#F8FAFC"
    surface-dim: "#D6D9EE"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FF"
    surface-container: "#EBEDFF"
    surface-container-high: "#E5E7FC"
    surface-container-highest: "#DFE1F6"
    on-surface: "#171B2A"
    surface-variant: "#DFE1F4"
    on-surface-variant: "#434655"
    outline: "#737686"
    outline-variant: "#C3C6D7"
    inverse-surface: "#2C303F"
    inverse-on-surface: "#EFF0FF"
    inverse-primary: "#B4C5FF"
  dark:
    primary: "#B4C5FF"
    on-primary: "#002A78"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#D2BBFF"
    on-secondary: "#3F008E"
    secondary-container: "#6001D1"
    on-secondary-container: "#C9AEFF"
    tertiary: "#4CD7F6"
    on-tertiary: "#003640"
    tertiary-container: "#00788C"
    on-tertiary-container: "#D7F6FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#050816"
    on-background: "#DFE1F6"
    surface: "#050816"
    surface-dim: "#050816"
    surface-bright: "#1E243B"
    surface-container-lowest: "#0A0D1C"
    surface-container-low: "#101529"
    surface-container: "#171B2E"
    surface-container-high: "#22273D"
    surface-container-highest: "#2D324A"
    on-surface: "#DFE1F6"
    surface-variant: "#434655"
    on-surface-variant: "#C3C6D7"
    outline: "#8D90A0"
    outline-variant: "#434655"
    inverse-surface: "#DFE1F6"
    inverse-on-surface: "#2C303F"
    inverse-primary: "#0053DB"
```

## Typography

A luxury editorial pairing: **Playfair Display** brings coffee-table book elegance and magazine gravitas to hero headlines and destination titles, while **Raleway** provides crisp, airy geometric clarity for UI controls and body copy. **Red Hat Mono** handles tabular metrics, trip dates, AI credit counters, and print specifications.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Raleway"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop views use a spacious **12-column fluid grid** inside a `1280px` max-width container with generous `32px` gutters and `64px–96px` vertical section breathing room. App workspace views (Dashboard, Book Editor) anchor a persistent `260px` frosted-glass sidebar on the left and fluid main canvas on the right. Every spacing token follows a strict `8px` base rhythm (`4px` half-step for micro-alignments).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Depth is achieved through **layered frosted glassmorphism** and **tinted ambient shadows** rather than heavy opaque borders:

- **Glass Surface:** Semi-transparent fills (`bg-white/10` in dark mode, `bg-white/75` in light mode) paired with `backdrop-blur-xl` (24px–32px) and subtle `border border-white/20` (dark) or `border-light-outline-variant/40` (light).
- **Ambient Glow:** Primary CTAs and highlighted cards cast soft, diffused royal-blue/purple ambient shadows (`shadow-[0_20px_50px_rgba(37,99,235,0.22)]`).
- **Tonal Layering:** Inside the SaaS dashboard, surfaces step from `abyssal-navy` (`#050816`) → `dark-surface-container-low` (`#101529`) → `dark-surface-container` (`#171B2E`).

## Shapes

Generous, organic VisionOS-inspired radii soften every container. Major feature cards, hero overlays, and book mockups use `24px` (`rounded-xl`), while nested controls step down proportionally (`16px` for inner media, `12px` for inputs, `9999px` pill for primary CTA buttons and status chips).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Everything feels subtly alive like floating travel postcards. Hover interactions scale imagery smoothly (`scale-[1.03]`) and lift glass cards (`-translate-y-1`) within `220ms`, while background aurora blobs and floating postcards drift on slow, effortless ambient cycles. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-hover:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 360ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone:** Evocative, editorial, and effortless—like a luxury travel magazine paired with an intelligent creative studio. Avoid generic SaaS hype or robotic AI jargon.
- **Capitalisation:** Title Case for primary headlines, destination names, and navigation items; Sentence case for descriptions, captions, and tooltips.
- **Action Labels:** Outcome-driven verb phrases (`Create My Book`, `Watch Demo`, `Explore Templates`, `Preview Hardcover`).
- **Numbers & Dates:** Tabular monospace (`Red Hat Mono`, `tabular-nums`) for trip dates (`Oct 14 – Oct 24, 2026`), photo counts (`142 photos`), and pricing.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
