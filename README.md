# Budget Planner

A beautiful, mobile-first budget tracking app built with React, TypeScript, and Vite.

**Demo features:**
- Track income/expenses across 8 categories with emoji icons
- Running balance (green positive / red negative)
- Monthly budget goal with progress bar
- Swipe-to-delete on mobile
- CSS-only expense bar chart
- Filter by category & date range
- Search entries
- CSV export
- localStorage persistence

**Visual:** Warm green gradient, glassmorphism cards, smooth animations.

**Tech:** React 19, TypeScript 5, Vite 6. Inter font from Google Fonts.

## Quick Start

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## i18n

All UI strings live in `src/strings.ts`. English default. RTL-ready via `dir="auto"` on text elements. Add languages by extending the `strings` object.

## Mobile-First

- `clamp()` fluid typography
- 44px minimum touch targets
- Tested at 375×667 (mobile) and 1280×800 (desktop)
- Proper viewport meta (`maximum-scale=1.0` prevents zoom on input focus)

---

Built by [nerct.dev](https://nerct.dev)
