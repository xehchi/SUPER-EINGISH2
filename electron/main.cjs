// Electron main process — wraps the existing web app + Express API
// in a desktop window. The frontend and backend are not modified.
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");
const http = require("http");

const PORT = process.env.PORT || 4137;
const APP_URL = `http://127.0.0.1:${PORT}`;

// Resolve paths that work both in dev and inside the packaged asar
const appRoot = app.isPackaged ? process.resourcesPath : path.join(__dirname, "..");
const distDir = path.join(appRoot, "dist");
const serverEntry = path.join(appRoot, "server", "index.js");

// Persist user data (settings + uploaded files) in the OS user-data dir
process.env.PORT = String(PORT);
process.env.STATIC_DIR = distDir;
process.env.DATA_DIR = path.join(app.getPath("userData"), "data");

async function startServer() {
  // server/index.js is an ES module — load it via dynamic import from CJS
  const url = require("url").pathToFileURL(serverEntry).href;
  await import(url);
}

function waitForServer(timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const tryOnce = () => {
      const req = http.get(APP_URL + "/", (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) return reject(new Error("server timeout"));
        setTimeout(tryOnce, 200);
      });
    };
    tryOnce();
  });
}

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    autoHideMenuBar: true,
    backgroundColor: "#ffffff",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadURL(APP_URL);

  // Open external links in the default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(async () => {
  try {
    await startServer();
    await waitForServer();
  } catch (e) {
    console.error("Failed to start embedded server:", e);
  }
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
