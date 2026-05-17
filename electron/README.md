# Super English — Desktop App (Electron)

The desktop build wraps the existing web app + Express server into a single
offline executable. All data is stored locally under the OS user-data folder
(`%APPDATA%/super-english/data` on Windows, `~/Library/Application Support/super-english/data` on macOS,
`~/.config/super-english/data` on Linux).

## One-time setup

```bash
npm install
npm install --save-dev electron @electron/packager
```

## Run in development

```bash
npm run build              # build the Vite frontend into ./dist
npm run electron           # launch the desktop window
```

## Package the executable

Build the frontend first, then package for your target OS:

```bash
npm run build

# Windows .exe
npm run electron:pack:win

# macOS .app
npm run electron:pack:mac

# Linux
npm run electron:pack:linux
```

The output is written to `./electron-release/Super English-<platform>-<arch>/`.
On Windows, double-click `Super English.exe`. On macOS, open `Super English.app`.
On Linux, run the `Super English` binary.

No internet connection is required at runtime — the Express server starts on
127.0.0.1 on a free local port, and the frontend is served from the bundled
`dist/` folder. Settings and uploaded files persist in the user-data folder
and survive app restarts.
