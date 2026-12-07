const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('carwashAPI', {
  load: () => ipcRenderer.invoke('data:load'),
  save: (data) => ipcRenderer.invoke('data:save', data),
  exportCSV: (csv, filename) => ipcRenderer.invoke('data:export', { csv, filename })
});
