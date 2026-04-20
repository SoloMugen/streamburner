# StreamBurner Development Notes

## Project Overview
StreamBurner is a premium, modular OTT video downloader built with Electron, React, and Tailwind CSS.

## Technical Architecture
- **Frontend**: Vite + React + Tailwind CSS v4.
- **Backend**: Electron Main process acting as an orchestration layer.
- **Engines**: Modular `BaseProvider` system in `electron/providers/`.
- **Styling**: Tailwind v4 with a custom glassmorphism theme defined in `src/index.css`.

## Core Features
1.  **Engine Manager**: Coordinates multiple downloads and broadcasts state via IPC (`queue-update`, `download-progress`).
2.  **Automated Authentication**: The "Login" button opens a `BrowserWindow` that automatically captures the `etp_rt` cookie and persists it in the `EngineManager` session store.
3.  **Crunchyroll Integration**: Spawns the decentralized Go binary (`bin/crunchyroll-downloader.exe`) as a child process, passing the captured session tokens.
4.  **Premium Dashboard**: Features real-time download tracking, blurred ambient backgrounds, and a unified platform switcher.

## Current Setup
- **Binary Location**: `StreamBurner/bin/crunchyroll-downloader.exe`
- **Session Handling**: Cookies are sniffed on `did-navigate` events in the login window.
- **Troubleshooting**: `Exit Code 1` often indicates missing FFmpeg or binary quarantine.

## Future Plans
- [ ] Implement Netflix/Amazon Prime interception logic using the established `BaseProvider` pattern.
- [ ] Add real metadata fetching for the Library view using TMDb or platform-specific APIs.
- [ ] Implement a system-wide "Dark Mode" toggle and custom color palette selector.

---
*Created by Antigravity - Advanced Agentic Coding Assistant*
