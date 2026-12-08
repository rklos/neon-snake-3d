import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('desktop', {
  quit: () => ipcRenderer.send('quit-game'),
});
