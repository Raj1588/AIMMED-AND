// electron/main.cjs
const { app, BrowserWindow, Menu, shell } = require("electron");
const path = require("path");
const fs = require("fs");

const isDev = !app.isPackaged;

// Optional: enable reload only in dev and ignore if module is missing
if (isDev) {
  try {
    require("electron-reload")(path.join(__dirname, ".."), {
      electron: path.join(__dirname, "..", "node_modules", ".bin", "electron"),
      hardResetMethod: "exit",
    });
  } catch (_) {
    // no-op if electron-reload isn't present
  }
}

function resolveIfExists(...p) {
  const full = path.join(...p);
  return fs.existsSync(full) ? full : null;
}

function createWindow() {
  // Preload is optional—only set if the file exists
  const preloadPath = resolveIfExists(__dirname, "preload.js");

  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    show: false, // show when ready
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    icon: path.join(
      __dirname,
      "build",
      process.platform === "win32" ? "icon.ico" : "icon.png"
    ),
    webPreferences: {
      preload: preloadPath || undefined,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      sandbox: false,
    },
  });

  if (isDev) {
    // Dev server from Vite; make sure vite.config uses port 5173
    win.loadURL("http://localhost:5173");
    // win.webContents.openDevTools({ mode: "detach" });
  } else {
    // Load the built HTML (Vite build outDir = dist)
    const indexPath = path.join(__dirname, "..", "dist", "index.html");
    win
      .loadFile(indexPath)
      .catch((err) =>
        console.error("Failed to load index.html:", indexPath, err)
      );
  }

  // Show when ready to avoid white flash
  win.once("ready-to-show", () => {
    win.show();
  });

  // Diagnostics to help with “blank screen” issues
  win.webContents.on("did-fail-load", (_e, code, desc, url) => {
    console.error("did-fail-load", { code, desc, url });
  });
  win.webContents.on("render-process-gone", (_e, details) => {
    console.error("render-process-gone", details);
  });
  win.on("unresponsive", () => {
    console.error("BrowserWindow became unresponsive");
  });

  // Handle external links (open in default browser)
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    // Block navigation away from the app; open external instead
    if (!isDev && !url.startsWith("file://")) {
      e.preventDefault();
      shell.openExternal(url);
    }
  });

  // Application menu
  createMenu();

  return win;
}

function createMenu() {
  const template = [
    {
      label: "AIMMED",
      submenu: [
        {
          label: "About AIMMED",
          click: () => shell.openExternal("https://github.com/your-repo/aimmed"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Window",
      submenu: [{ role: "minimize" }, { role: "close" }],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  // Set explicit AppUserModelID for Windows notifications/jumplists
  if (process.platform === "win32") {
    app.setAppUserModelId("app.aimmed.clinic.flow");
  }

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// Extra safety: prevent arbitrary new-window creation in old APIs
app.on("web-contents-created", (_event, contents) => {
  contents.on("new-window", (e, url) => {
    e.preventDefault();
    shell.openExternal(url);
  });
});
