# DevDesk

**DevDesk** is a lightweight desktop utility built with **Electron.js**, designed to demonstrate clean, secure desktop application architecture with native OS integrations.

## Features

- **System Information** – View real-time hardware and OS details including hostname, platform, architecture, OS version, CPU model, logical cores, total/free RAM, and system uptime.
- **File & Folder Manager** – Open native OS dialogs to select files or folders and display the chosen path.
- **Desktop Notifications** – Trigger and verify native desktop notifications directly from the app.
- **Custom Application Menu** – Includes File (`Open File`, `Exit`), Edit, View (Reload, DevTools, Zoom, Fullscreen), and Help (`About DevDesk`) menus.
- **Security-First Setup** – Uses `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, a strict Content Security Policy, and a `preload.js` bridge for IPC communication.

## Tech Stack

- **Electron** (`^45.6.1`)
- **HTML / CSS / JavaScript**
- **Node.js** (`os`, `path`, Electron IPC)

## Getting Started

```bash
# Install dependencies
npm install

# Run the application
npm start
```