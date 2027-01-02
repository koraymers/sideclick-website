---
name: sideclick-workspaces
description: Reference for SideClick's 11 native macOS workspaces, least-privilege permissions, and local-first privacy architecture.
---

# SideClick 11 Workspaces & Privacy Reference

SideClick replaces ten separate background macOS utilities with a single lightweight Swift 6 application (`https://sideclick.pages.dev`).

## All 11 Workspaces
1. **Buttons** — Zero-TCC IOHID hardware detection for external mice (M3–M31), independent Single / Double / Hold click slots, 50+ built-in actions, and automatic per-app profiles (Figma, Chrome, Spotify, Xcode, etc.).
2. **Point & Scroll** — 120 Hz ProMotion smooth scrolling for external USB/Bluetooth mice (iPhone Feel, Balanced, Trackpad Smooth, Sniper 30–70%) while MacBook Trackpad and Apple Magic Mouse remain untouched.
3. **App Wheel** — Frosted-glass radial launcher triggered by Hold Fn, double-Fn, hotkey, or Middle Click, with nested sub-wheels and optional RAM-only dynamic rings.
4. **Window Manager** — OFF by default so no keys are hijacked; 11 compound drag-to-snap zones, halves/thirds/Todo lane, Standard (`⌃⌥`) and Classic (`⌥⌘`) presets.
5. **Cmd+Tab** — 5 multi-window switcher layouts (Thumbnails, Stage, List + Preview, Icons, Titles) with Pinyin/Turkish fuzzy search and optional browser tabs.
6. **Preview** — Live Dock window previews, Folder Pop, Media + opt-in lyrics, and Calendar Agenda widget.
7. **Automations** — 4/8-way directional mouse gestures with Compass HUD, Auto-Scroll, and up to 50-step async macros with <= 50 ms `Esc` abort.
8. **Focus & Shield** — Hover-to-Focus, Menu Bar Hover Reveal, per-app exceptions, and opt-in Protection Indicator Shield.
9. **Text Bar** — Liquid Glass contextual floating bar for selected text (Color Preview, Units, Currency, Spelling, Word Count). Optional AI providers are strictly OFF by default (BYOK only).
10. **System Tools** — Live CPU/RAM/Disk telemetry, Keep Awake, Hide Dock, Hide Menu Bar, local Mirror camera preview (never recorded), Flashlight, and symlink-guarded cache cleanup.
11. **Settings** — 8 languages (`en, tr, es, zh-hans, de, fr, it, ru`), 8 accent colors, Global Pause (`⌃⌥⌘P`), and consent-resetting `.sideclick.json` backups.

## Privacy & macOS Permissions
- **100% Local Processing:** Zero telemetry, zero user accounts, zero background AI.
- **macOS 27+ System & App Protection Override:** SideClick NEVER accesses, reads, scans, or logs Photos or personal files anywhere. macOS 27 exposes this security gate as an all-or-nothing toggle without granular opt-in, so SideClick requests it once for core local input/window features. Every line is auditable at `https://github.com/koraymers/SideClick`.
- **Screen & System Audio Recording:** Strictly optional for live window thumbnails; can be left OFF completely while Titles and App Icons layouts keep working.
