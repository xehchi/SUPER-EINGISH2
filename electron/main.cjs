// Electron main process — wraps the existing Express server + Vite-built frontend
// into a standalone desktop app. Everything runs locally on 127.0.0.1, no
// internet connection required.
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");
const net = require("net");

const isDev = !app.isPackaged;

// Resolve paths that work both in dev (project root) and packaged (resources/app)
const ROOT = isDev ? path.join(__dirname, "..") : path.join(process.resourcesPath, "app");
const DIST_DIR = path.join(ROOT, "dist");
const SERVER_ENTRY = path.join(ROOT, "server", "index.js");
const DATA_DIR = path.join(app.getPath("userData"), "data");

process.env.DATA_DIR = DATA_DIR;
process.env.STATIC_DIR = DIST_DIR;

let mainWindow = null;
let serverStarted = false;

function findFreePort(start = 4317) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.listen(start, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on("error", () => resolve(findFreePort(start + 1)));
  });
}

async function startServer() {
  if (serverStarted) return process.env.PORT;
  const port = await findFreePort(4317);
  process.env.PORT = String(port);
  // Load the express app in-process so it gets bundled with the executable.
  require(SERVER_ENTRY);
  serverStarted = true;
  // Wait for the port to accept connections
  await new Promise((resolve) => {
    const tryConnect = () => {
      const s = net.connect(port, "127.0.0.1", () => { s.end(); resolve(); });
      s.on("error", () => setTimeout(tryConnect, 100));
    };
    tryConnect();
  });
  return port;
}

async function createWindow() {
  const port = await startServer();
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: "#ffffff",
    title: "Super English",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadURL(`http://127.0.0.1:${port}/`);
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.on("closed", () => { mainWindow = null; });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
