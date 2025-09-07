/**
 * VR Studio Pro - Preload Script
 * Secure bridge between Electron main process and renderer
 */

import { contextBridge, ipcRenderer } from 'electron';

// Security: Only expose specific APIs to renderer process
const electronAPI = {
    // Application Info
    app: {
        getVersion: () => ipcRenderer.invoke('app:get-version'),
        getPlatform: () => ipcRenderer.invoke('app:get-platform'),
        getConfig: () => ipcRenderer.invoke('app:get-config')
    },

    // File System Operations
    file: {
        showOpenDialog: (options: any) => ipcRenderer.invoke('file:show-open-dialog', options),
        showSaveDialog: (options: any) => ipcRenderer.invoke('file:show-save-dialog', options)
    },

    // Project Management
    project: {
        addRecent: (path: string) => ipcRenderer.invoke('project:add-recent', path),
        getRecent: () => ipcRenderer.invoke('project:get-recent')
    },

    // Performance Monitoring
    performance: {
        getSystemInfo: () => ipcRenderer.invoke('performance:get-system-info')
    },

    // Window Controls
    window: {
        minimize: () => ipcRenderer.invoke('window:minimize'),
        maximize: () => ipcRenderer.invoke('window:maximize'),
        close: () => ipcRenderer.invoke('window:close'),
        toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen')
    },

    // Settings Management
    settings: {
        update: (updates: any) => ipcRenderer.invoke('settings:update', updates)
    },

    // Menu Event Listeners
    menu: {
        on: (channel: string, callback: (...args: any[]) => void) => {
            ipcRenderer.on(channel, callback);
        },
        off: (channel: string, callback: (...args: any[]) => void) => {
            ipcRenderer.removeListener(channel, callback);
        }
    }
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Development utilities (only in dev mode)
if (process.env.NODE_ENV === 'development') {
    contextBridge.exposeInMainWorld('__DEV__', {
        openDevTools: () => ipcRenderer.send('dev:open-devtools'),
        reloadApp: () => ipcRenderer.send('dev:reload'),
        logToMain: (message: any) => ipcRenderer.send('dev:log', message)
    });
}

console.log('✅ Preload script loaded - Secure bridge established');