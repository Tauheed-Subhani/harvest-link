# HarvestLink

Agricultural Supply Chain Intelligence & Coordination Platform, by Team GOAT.

Everything about the project is in [docs/README.md](docs/README.md). Progress is in
[docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Run it with one command

You need [Node.js 24](https://nodejs.org) and [Git](https://git-scm.com). In PowerShell:

```powershell
git clone https://github.com/Tauheed-Subhani/harvest-link; cd harvest-link; npm run go
```

The first start installs the packages, which takes a few minutes. It asks once for the Supabase
project URL and publishable key; get both from the project owner. Then open
http://localhost:3000. Next time, `npm run go` in the folder is enough.

To use your own database instead, see tasks M3 to M8 in
[docs/MANUAL_SETUP_GUIDE.md](docs/MANUAL_SETUP_GUIDE.md).

## Commands

| Command            | Does                                      |
| ------------------ | ----------------------------------------- |
| `npm run go`       | Installs what is missing and starts it    |
| `npm ci`           | Installs the exact packages               |
| `npm run dev`      | Starts the site at http://localhost:3000  |
| `npm run verify`   | Lint, types, unit tests, production build |
| `npm run test:e2e` | Browser tests                             |

The browser tests need Chromium once: `npx playwright install chromium --only-shell`.
