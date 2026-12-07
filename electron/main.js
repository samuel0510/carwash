const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const dataDir = app.getPath('userData');
const dataFile = path.join(dataDir, 'carwash-data.json');

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
  } catch {
    return null;
  }
}

function saveData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

// Persistencia: la app web pide guardar y cargar el JSON
ipcMain.handle('data:load', () => loadData());
ipcMain.handle('data:save', (_e, data) => {
  try {
    saveData(data);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});
ipcMain.handle('data:export', async (_e, { csv, filename }) => {
  const result = await dialog.showSaveDialog({ defaultPath: filename });
  if (result.canceled) return { ok: false, canceled: true };
  fs.writeFileSync(result.filePath, '\uFEFF' + csv, 'utf-8');
  return { ok: true, path: result.filePath };
});

app.whenReady().then(() => {
  if (!process.env.VITE_DEV_SERVER_URL) {
    // en producción la app empaquetada sirve dist/
  }
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
