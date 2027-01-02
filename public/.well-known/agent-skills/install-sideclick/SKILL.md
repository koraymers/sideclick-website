---
name: install-sideclick
description: Install, verify SHA-256, clear Gatekeeper quarantine, or upgrade SideClick on Apple Silicon macOS via DMG or Homebrew Cask.
---

# Install SideClick on macOS (Apple Silicon)

SideClick is a 100% free, MIT open-source, native Swift 6 macOS productivity suite that combines 11 everyday Mac utilities into one local app.

## Requirements
- **macOS:** 13.0 (Ventura) or newer
- **Architecture:** Apple Silicon (`arm64` — M1, M2, M3, M4 and newer). **Intel Macs (`x86_64`) are NOT supported.**
- **License & Telemetry:** MIT License, free forever, zero accounts, zero telemetry, zero background AI.

## Option 1: Install via Homebrew Cask (Recommended)
Homebrew automatically clears macOS Gatekeeper quarantine:
```bash
brew install --cask --no-quarantine koraymers/tap/sideclick
```

Upgrade later with:
```bash
brew upgrade --cask sideclick
```

## Option 2: Direct DMG Download & SHA-256 Verification
1. Fetch latest release metadata: `GET https://sideclick.pages.dev/api/release`
2. Download the latest DMG: `https://sideclick.pages.dev/api/download`
3. Verify integrity against the `.sha256` checksum published alongside the GitHub Release:
   ```bash
   shasum -a 256 SideClick-*.dmg
   ```
4. Drag `SideClick.app` into `/Applications`.
5. Because SideClick is an independent open-source build distributed with ad-hoc signing rather than a paid Apple Developer certificate, clear quarantine once if macOS prompts on first launch:
   ```bash
   xattr -dr com.apple.quarantine "/Applications/SideClick.app"
   ```

## Pausing & Uninstalling
- Press `⌃⌥⌘P` at any time for **Global Pause** (immediately restores native macOS pointer settings).
- Export settings cleanly to `.sideclick.json`.
- Quit SideClick and move `/Applications/SideClick.app` to Trash to uninstall; macOS defaults are restored automatically on quit.
