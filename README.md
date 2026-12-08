<div align="center">

<img src="assets/icons/icon.png" alt="DevDesk logo" width="100" />

# DevDesk 2.0

**Your developer productivity workspace — all in one desktop application.**

![Version](https://img.shields.io/badge/version-2.0.0-6366F1)
![Electron](https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![Windows](https://img.shields.io/badge/Platform-Windows%20x64-0078D4)

[Features](#features) · [Getting Started](#getting-started) · [Windows Build](#windows-build) · [Architecture](#architecture) · [Releases](https://github.com/dhruvil-patel009/devdesk-software/releases)

</div>

## Overview

DevDesk is a local-first desktop productivity application designed to help developers organize daily tasks, manage notes, browse files and monitor system information from a unified workspace.

Built with Electron, React, Vite and SQLite, DevDesk demonstrates a modular desktop architecture, native operating system integrations, persistent local storage and security-conscious communication between the renderer and main process.

## Features

| Module | Capabilities |
| --- | --- |
| Dashboard | Workspace overview, task and note statistics |
| Task Manager | Create, edit, delete and complete tasks; priorities and due dates |
| Notes Manager | Create, edit, categorize, pin and delete notes |
| File Manager | Native folder selection, browsing, folder creation, opening, renaming, copying and deleting supported items |
| System Information | Hostname, OS, architecture, CPU, RAM and uptime |
| Desktop Notifications | Native operating system notifications |
| Application Settings | Theme preferences, application information and storage management |
| System Tray & Startup | Tray integration and configurable startup behavior |
| Backup & Restore | Local SQLite backups and database restoration |
| Import & Export | JSON import with preview and duplicate detection; JSON and CSV export |
| Application Logs | Log levels, rotation, search, filtering, export and clear operations |
| Application Branding | Custom logo, splash screen and window controls |
| Windows Distribution | Electron Builder and NSIS installer configuration |
| Software Updates | GitHub Releases-based update checking, download progress and user-confirmed installation |

> Distribution and automatic update features require successful packaged-application testing before being considered production-ready.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Electron | Desktop runtime and native OS integration |
| React | Component-based user interface |
| Vite | Frontend development and production bundling |
| JavaScript | Application logic |
| CSS | Responsive layouts and themes |
| Node.js | Main-process services and filesystem operations |
| SQLite (`node:sqlite`) | Local persistent database |
| Lucide React | Interface icons |
| Electron Builder | Windows packaging and installer generation |
| NSIS | Windows installation wizard |
| Electron Updater | Software update integration |
| GitHub Releases | Release artifact distribution |

## Architecture

```mermaid
flowchart TD
    UI[React Renderer] --> Bridge[Preload / Context Bridge]
    Bridge --> IPC[Validated IPC Handlers]
    IPC --> Main[Electron Main Process]
    Main --> DB[(SQLite Database)]
    Main --> Files[File Services]
    Main --> Logs[Logging Services]
    Main --> OS[Native OS Integrations]
    Main --> Updates[Update Service]
    Updates --> GH[GitHub Releases]
```

The renderer is responsible for presentation and user interactions. Privileged operations are handled in the Electron main process through explicitly exposed preload APIs and validated IPC handlers.

## Project Structure

```text
devdesk-software/
├── assets/
│   ├── icons/                 # Application and tray icons
│   └── splash/                # Startup splash screen
├── electron/
│   ├── main.js                # Application lifecycle and IPC
│   ├── preload.js             # Restricted renderer bridge
│   ├── database.js            # SQLite schema and operations
│   ├── file-service.js        # File management
│   ├── file-security-service.js
│   ├── security-service.js
│   ├── validation-service.js
│   ├── settings-service.js
│   ├── backup-service.js
│   ├── import-export-service.js
│   ├── logger-service.js
│   ├── error-service.js
│   ├── log-viewer-service.js
│   ├── updater-service.js
│   ├── splash-service.js
│   ├── tray-service.js
│   ├── startup-service.js
│   └── app-info-service.js
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   └── main.jsx
├── scripts/                   # Development utilities
├── dist/                      # Generated frontend build
├── release/                   # Generated desktop packages
├── index.html
├── vite.config.js
└── package.json
```

## Getting Started

### Prerequisites

- Windows x64 (primary packaging target)
- Node.js compatible with the project's Vite and Electron dependencies
- npm
- Git

### Installation

```bash
git clone https://github.com/dhruvil-patel009/devdesk-software.git
cd devdesk-software
npm install
npm run dev
```

The development workflow starts the React/Vite frontend and Electron application using the configured project scripts.

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start development environment |
| `npm run build` | Build React frontend for production |
| `npm run generate:icons` | Generate PNG and ICO assets |
| `npm run pack` | Generate unpacked Windows application |
| `npm run dist:win` | Generate Windows NSIS installer |
| `npm run dist:portable` | Generate portable Windows executable |

## Windows Build

```bash
npm run pack
npm run dist:win -- --publish never
```

Expected output:

```text
release/
├── win-unpacked/
│   └── DevDesk.exe
├── DevDesk-Setup-2.0.0.exe
├── DevDesk-Setup-2.0.0.exe.blockmap
└── latest.yml
```

Update metadata and blockmaps depend on the packaging configuration. Test the unpacked application before distributing the installer. End users do not need a separate Node.js or npm installation.

For available installers, visit the [GitHub Releases page](https://github.com/dhruvil-patel009/devdesk-software/releases). Public distribution should use trusted code signing.

## Local Database & Data Management

DevDesk uses SQLite for task and note persistence. The database is stored outside the installation directory using Electron's `app.getPath("userData")`.

```text
userData/
├── devdesk.db
├── backups/
└── logs/
```

The application supports local database backups, restoration, JSON imports and JSON/CSV exports. Import operations validate records and skip matching duplicates. Back up important data before restoring a database or installing an update. Separate computers have separate local databases; automatic cloud synchronization is not included.

## Security

DevDesk's security design includes:

- Context isolation enabled and Node integration disabled in the renderer.
- Renderer sandboxing and Content Security Policy.
- Restricted preload APIs and IPC sender validation.
- Backend input validation and parameterized SQLite queries.
- Folder authorization and file path validation.
- Navigation restrictions and browser permission controls.
- Centralized error handling and bounded application logs.
- No GitHub access tokens embedded in distributed application code.

These measures are defense-in-depth controls, not a guarantee of security. Production builds require additional security testing, dependency review and trusted code signing.

## Software Updates

The planned release workflow uses `electron-updater` and public GitHub Releases. Installed NSIS builds can check for stable versions, display download progress and install updates after user confirmation.

For each release:

1. Update the version in `package.json`.
2. Build the installer and generated update metadata together.
3. Create a matching Git tag, such as `v2.0.1`.
4. Upload the installer, `latest.yml` and generated blockmap to the GitHub release.
5. Test the update from a previously installed version and verify data persistence.

Do not manually edit generated update metadata or embed publishing credentials in the application.



## Application Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Task Manager
![Task Manager](docs/screenshots/tasks.png)

### Notes Manager
![Notes Manager](docs/screenshots/notes.png)

### File Manager
![File Manager](docs/screenshots/file-manager.png)

### Import / Export
![Import Export](docs/screenshots/import-export.png)

### Storage
![Storage](docs/screenshots/storage.png)

### Backup and Restore
![Backup and Restore](docs/screenshots/backup-and-restore.png)

### Application Logs
![Application Logs](docs/screenshots/application-logs.png)

### Settings
![Settings](docs/screenshots/settings.png)

### Software Updates
![Software Updates](docs/screenshots/software-updates.png)

### About
![About](docs/screenshots/about.png)


## Release Readiness

- [ ] Verify all features in the packaged Windows application.
- [ ] Test database backup, restore and persistence across updates.
- [ ] Complete end-to-end automatic update testing.
- [ ] Review dependencies and application security.
- [ ] Configure trusted code signing for public distribution.
- [ ] Configure automated builds using GitHub Actions.
- [ ] Publish final release notes and screenshots.

## Contributing

Suggestions, bug reports and improvements are welcome through [GitHub Issues](https://github.com/dhruvil-patel009/devdesk-software/issues). For code changes, create a branch, test the changes locally and submit a pull request.

## Author

**Dhruvil Patel** — [GitHub Profile](https://github.com/dhruvil-patel009)

## License

Refer to the repository's LICENSE file if provided. No additional license is granted by this README.

---

<div align="center">

**DevDesk — Organize. Develop. Stay Productive.**

If you find this project useful, consider giving it a star on GitHub.

</div>
