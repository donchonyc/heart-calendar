---
name: "TimeTree Web — Obsidian & Emerald"
description: "A dark-first, high-clarity shared calendar design system inspired by TimeTree, pairing deep neutral surfaces with vibrant emerald accents and scannable typographic hierarchy."
---

## Overview

TimeTree Web is a collaborative calendar workspace designed for families, households, small teams, and personal multi-calendar organization. It translates TimeTree's calm, approachable dark-mode mobile experience into a spacious desktop web application. The visual style combines **Modern Minimalism** with **Tonal Layering**: deep obsidian neutrals eliminate glare during all-day schedule planning, while crisp emerald green signals active navigation, primary actions, and today's focus.

The interface defaults to **Dark Mode** (`class="dark"` on `<html>`), using subtle surface elevation steps rather than heavy drop shadows or harsh borders. Every element prioritizes glanceability—events, shared calendars, and member avatars stand out cleanly against quiet grid lines.

## Colors

The palette anchors on **Muted Sage-Emerald** (`#2A6F58`) for primary actions, active tabs, and today's indicator, paired with **Slate Blue** (`#2B5B78`) for member identity and family calendars, **Warm Bronze** (`#6E5329`) for team labels, and **Muted Wine** (`#7A2E32`) for public holidays. Dark mode surfaces step smoothly from `#0D0F0F` (lowest) through `#121414` (base canvas) up to `#282A2A` (interactive pills and modals), keeping chroma restrained so dense schedules remain comfortable to scan.

- **Primary / Primary Container:** Used for primary CTAs (`New Event`, `Create calendar`), active tab underlines, and personal events.
- **Secondary:** Used for member avatars, family calendar pills, and contextual links.
- **Tertiary / Error:** Used for holiday event pills (Christmas, New Year's), Sunday/holiday date numerals, and account alerts.
- **Surface Tiers:** `surface` (`#121414`) forms the main calendar grid; `surface-container-low` (`#1A1C1C`) frames the sidebar and navigation; `surface-container` (`#1E2020`) and `surface-container-high` (`#282A2A`) elevate cards, pills, and modals.

```yaml
colors:
  holiday-red: "#7A2E32"
  on-holiday-red: "#F8E5E6"
  amber-label: "#6E5329"
  on-amber-label: "#F5EAD8"
  lavender-label: "#4C446E"
  on-lavender-label: "#EAE6F7"
  plum-label: "#663B57"
  on-plum-label: "#F5E4EE"
  teal-label: "#235C5E"
  on-teal-label: "#E1F2F2"
  olive-label: "#4A592F"
  on-olive-label: "#ECF2E1"
  coral-label: "#784436"
  on-coral-label: "#F7E7E2"
  light:
    primary: "#006C47"
    on-primary: "#FFFFFF"
    primary-container: "#2A6F58"
    on-primary-container: "#E6F4EE"
    secondary: "#00668A"
    on-secondary: "#FFFFFF"
    secondary-container: "#2B5B78"
    on-secondary-container: "#E2F0F8"
    tertiary: "#A6383B"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FC7978"
    on-tertiary-container: "#711019"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9F9"
    on-background: "#1A1C1C"
    surface: "#F9F9F9"
    surface-dim: "#DADAD9"
    surface-bright: "#F9F9F9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F3F3"
    surface-container: "#EEEEED"
    surface-container-high: "#E8E8E7"
    surface-container-highest: "#E2E2E2"
    on-surface: "#1A1C1C"
    surface-variant: "#D7E6DA"
    on-surface-variant: "#3C4A41"
    outline: "#6C7A71"
    outline-variant: "#BBCABF"
    inverse-surface: "#2F3131"
    inverse-on-surface: "#F1F1F0"
    inverse-primary: "#6DB89C"
  dark:
    primary: "#6DB89C"
    on-primary: "#0F2B21"
    primary-container: "#2A6F58"
    on-primary-container: "#E6F4EE"
    secondary: "#8AB8D4"
    on-secondary: "#0E2533"
    secondary-container: "#2B5B78"
    on-secondary-container: "#E2F0F8"
    tertiary: "#D48B88"
    on-tertiary: "#3A1517"
    tertiary-container: "#7A2E32"
    on-tertiary-container: "#F8E5E6"
    error: "#D48B88"
    on-error: "#3A1517"
    error-container: "#7A2E32"
    on-error-container: "#F8E5E6"
    background: "#121414"
    on-background: "#E2E2E2"
    surface: "#121414"
    surface-dim: "#121414"
    surface-bright: "#383939"
    surface-container-lowest: "#0D0F0F"
    surface-container-low: "#1A1C1C"
    surface-container: "#1E2020"
    surface-container-high: "#282A2A"
    surface-container-highest: "#333535"
    on-surface: "#E2E2E2"
    surface-variant: "#3C4A41"
    on-surface-variant: "#BBCABF"
    outline: "#86948A"
    outline-variant: "#3C4A41"
    inverse-surface: "#E2E2E2"
    inverse-on-surface: "#2F3131"
    inverse-primary: "#2A6F58"
```

## Typography

A clean, geometric-and-humanist pairing keeps dense monthly grids effortless to scan. **Alata** lends crisp geometric clarity to month headers (`Dec 2026`) and view titles, **Instrument Sans** delivers high x-height legibility for event pills, sidebar items, and form labels, and **Source Code Pro** handles tabular timestamps and keyboard shortcuts. Use `tabular-nums` on all date numerals and event times.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop web layouts use a **persistent left navigation rail / sidebar** (`260px`) paired with a **fluid 7-column CSS Grid** for the monthly calendar canvas (`min-h-screen`), ensuring every day cell stretches evenly across the viewport. Mobile views (`< 768px`) collapse the sidebar into a top calendar-switcher pill bar and a floating bottom pill navigation dock (`Events`, `List`, `Activity`, `More`). A strict `4px` / `8px` spacing scale governs all gutters, cell padding, and component gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) and ultra-subtle `1px` ghost borders (`outline-variant` at low opacity) rather than heavy drop shadows. Today's column/cell receives a gentle `surface-container-low` highlight, and floating action buttons or modals sit on `surface-container-high` with crisp `outline-variant` hairlines.

## Shapes

Corners are friendly and tactile without feeling cartoonish. Event pills use `sm` (`4px`) or `DEFAULT` (`8px`) for clean multi-day spanning; cards, calendar cover thumbnails, and day detail drawers use `md` (`12px`) or `lg` (`16px`); navigation pills, search bars, and primary action buttons use `full` (`9999px`) to echo TimeTree's signature floating dock and pill controls.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, quiet, and purposeful. Hovering calendar cells, switching tabs, or toggling event filters responds in `100ms` (`ease-out`), while opening a day-detail drawer or New Event modal decelerates smoothly over `220ms`. Nothing loops or bounces unnecessarily, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is **warm, concise, and action-oriented**—matching TimeTree's approachable household-and-team tone without corporate jargon.
- **Capitalisation:** Title Case for navigation tabs and primary buttons (`Calendar List`, `Create Calendar`, `Add Event`); Sentence case for helper copy and empty states (`No events scheduled for today.`).
- **Terminology:** Use `Calendar` (not `Workspace` or `Board`), `Event` (not `Task` or `Appointment`), `Memo` (for undated notes), and `Member` (for shared participants).
- **Dates & Times:** Use `Dec 2026` in month headers, `Wed, Dec 9` in detail drawers, and `5:00 PM` with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-initials`, `avatar-icon`
- **Button** → `@components/button.html` — `button-primary`, `button-primary-disabled`, `button-secondary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-filter`, `chip-input`, `chip-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
