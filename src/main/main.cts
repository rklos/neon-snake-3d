import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'node:path';

function createWindow() {
  const window = new BrowserWindow({
    title: 'Neon Snake 3D',
    width: 1120,
    height: 760,
    minWidth: 640,
    minHeight: 480,
    backgroundColor: '#060916',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: join(__dirname, 'preload.cjs'),
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  void window.loadFile(join(__dirname, '../renderer/index.html'));
}

ipcMain.on('quit-game', event => {
  if (event.senderFrame === event.sender.mainFrame && BrowserWindow.fromWebContents(event.sender)) {
    app.quit();
  }
});

void app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
