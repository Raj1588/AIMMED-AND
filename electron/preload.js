const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Platform info
  platform: process.platform,
  version: process.versions.electron,
  isElectron: true,
  
  // Print functionality for Electron
  printContent: (htmlContent) => ipcRenderer.invoke('print-content', htmlContent),
  
  // Add more secure APIs as needed for your application
});

// Security: Remove dangerous globals
delete window.require;
delete window.exports;
delete window.module;
