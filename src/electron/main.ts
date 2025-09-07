/**
 * VR Studio Pro - Professional Desktop Application
 * Electron Main Process - Professional-grade VR/AR Development Environment
 */

import { app, BrowserWindow, Menu, dialog, shell, ipcMain, protocol } from 'electron';
import { join, resolve } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { createHash } from 'crypto';

// Development vs Production detection
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = !isDevelopment;

// Application Configuration
interface AppConfig {
    windowBounds: {
        width: number;
        height: number;
        x?: number;
        y?: number;
    };
    performance: {
        hardwareAcceleration: boolean;
        webGLVersion: '1' | '2' | 'auto';
        multiSample: boolean;
        vsync: boolean;
    };
    features: {
        devTools: boolean;
        autoUpdater: boolean;
        crashReporter: boolean;
        telemetry: boolean;
    };
    workspace: {
        recentProjects: string[];
        defaultDirectory: string;
        autoSave: boolean;
        backupInterval: number; // minutes
    };
}

class VRStudioProApp {
    private mainWindow: BrowserWindow | null = null;
    private config: AppConfig;
    private configPath: string;
    private appVersion: string;

    constructor() {
        this.appVersion = app.getVersion();
        this.configPath = join(app.getPath('userData'), 'config.json');
        this.config = this.loadConfig();
        
        this.initializeApp();
    }

    private loadConfig(): AppConfig {
        const defaultConfig: AppConfig = {
            windowBounds: {
                width: 1920,
                height: 1080,
                x: undefined,
                y: undefined
            },
            performance: {
                hardwareAcceleration: true,
                webGLVersion: '2',
                multiSample: true,
                vsync: true
            },
            features: {
                devTools: isDevelopment,
                autoUpdater: isProduction,
                crashReporter: isProduction,
                telemetry: false
            },
            workspace: {
                recentProjects: [],
                defaultDirectory: join(app.getPath('documents'), 'VR Studio Pro Projects'),
                autoSave: true,
                backupInterval: 5
            }
        };

        if (existsSync(this.configPath)) {
            try {
                const savedConfig = JSON.parse(readFileSync(this.configPath, 'utf-8'));
                return { ...defaultConfig, ...savedConfig };
            } catch (error) {
                console.error('Failed to load config:', error);
            }
        }

        return defaultConfig;
    }

    private saveConfig(): void {
        try {
            writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
        } catch (error) {
            console.error('Failed to save config:', error);
        }
    }

    private async initializeApp(): Promise<void> {
        // Handle app ready
        await app.whenReady();
        
        // Configure app behavior
        this.setupAppBehavior();
        
        // Register custom protocols
        this.registerProtocols();
        
        // Create main window
        await this.createMainWindow();
        
        // Setup IPC handlers
        this.setupIPC();
        
        // Create application menu
        this.createApplicationMenu();
        
        // Setup auto-updater (production only)
        if (this.config.features.autoUpdater) {
            this.setupAutoUpdater();
        }

        console.log(`🚀 VR Studio Pro v${this.appVersion} ready`);
    }

    private setupAppBehavior(): void {
        // Security: Prevent new window creation from renderer
        app.on('web-contents-created', (_, contents) => {
            contents.on('new-window', (event, url) => {
                event.preventDefault();
                shell.openExternal(url);
            });

            // Prevent navigation to external URLs
            contents.on('will-navigate', (event, url) => {
                if (url !== contents.getURL()) {
                    event.preventDefault();
                }
            });
        });

        // macOS behavior
        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', async () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                await this.createMainWindow();
            }
        });

        // Handle app shutdown
        app.on('before-quit', () => {
            this.saveConfig();
        });
    }

    private registerProtocols(): void {
        // Custom protocol for local asset loading
        protocol.registerFileProtocol('vrstudio', (request, callback) => {
            const url = request.url.substr(10); // Remove 'vrstudio://'
            const filePath = resolve(__dirname, '../assets', url);
            
            if (existsSync(filePath)) {
                callback({ path: filePath });
            } else {
                callback({ error: -6 }); // FILE_NOT_FOUND
            }
        });
    }

    private async createMainWindow(): Promise<void> {
        const { width, height, x, y } = this.config.windowBounds;

        this.mainWindow = new BrowserWindow({
            width,
            height,
            x,
            y,
            minWidth: 1280,
            minHeight: 720,
            show: false, // Don't show until ready
            frame: true,
            titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
            backgroundColor: '#0a0a0a',
            icon: this.getAppIcon(),
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                enableRemoteModule: false,
                preload: join(__dirname, 'preload.js'),
                webSecurity: true,
                experimentalFeatures: true,
                webgl: true,
                hardwareAcceleration: this.config.performance.hardwareAcceleration
            }
        });

        // Configure WebGL preferences
        if (this.config.performance.webGLVersion === '2') {
            this.mainWindow.webContents.setVisualZoomLevelLimits(1, 1);
        }

        // Load the application
        const startUrl = isDevelopment
            ? 'http://localhost:8080'
            : `file://${join(__dirname, '../renderer/index.html')}`;

        await this.mainWindow.loadURL(startUrl);

        // Show window when ready
        this.mainWindow.once('ready-to-show', () => {
            if (this.mainWindow) {
                this.mainWindow.show();
                
                // Focus on the window
                this.mainWindow.focus();
                
                // Open DevTools in development
                if (isDevelopment && this.config.features.devTools) {
                    this.mainWindow.webContents.openDevTools({
                        mode: 'detach'
                    });
                }
            }
        });

        // Handle window events
        this.mainWindow.on('closed', () => {
            this.mainWindow = null;
        });

        this.mainWindow.on('resize', () => {
            if (this.mainWindow) {
                const [width, height] = this.mainWindow.getSize();
                this.config.windowBounds.width = width;
                this.config.windowBounds.height = height;
            }
        });

        this.mainWindow.on('move', () => {
            if (this.mainWindow) {
                const [x, y] = this.mainWindow.getPosition();
                this.config.windowBounds.x = x;
                this.config.windowBounds.y = y;
            }
        });

        // Handle navigation errors
        this.mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
            console.error('Failed to load application:', errorCode, errorDescription);
        });

        // Security: Prevent opening new windows
        this.mainWindow.webContents.setWindowOpenHandler(() => {
            return { action: 'deny' };
        });

        console.log('✅ Main window created');
    }

    private setupIPC(): void {
        // Application info
        ipcMain.handle('app:get-version', () => this.appVersion);
        ipcMain.handle('app:get-platform', () => process.platform);
        ipcMain.handle('app:get-config', () => this.config);

        // File operations
        ipcMain.handle('file:show-open-dialog', async (_, options) => {
            if (this.mainWindow) {
                const result = await dialog.showOpenDialog(this.mainWindow, options);
                return result;
            }
            return { canceled: true };
        });

        ipcMain.handle('file:show-save-dialog', async (_, options) => {
            if (this.mainWindow) {
                const result = await dialog.showSaveDialog(this.mainWindow, options);
                return result;
            }
            return { canceled: true };
        });

        // Project management
        ipcMain.handle('project:add-recent', (_, projectPath: string) => {
            const recentProjects = this.config.workspace.recentProjects;
            const index = recentProjects.indexOf(projectPath);
            
            if (index > -1) {
                recentProjects.splice(index, 1);
            }
            
            recentProjects.unshift(projectPath);
            
            // Limit to 10 recent projects
            this.config.workspace.recentProjects = recentProjects.slice(0, 10);
            this.saveConfig();
        });

        ipcMain.handle('project:get-recent', () => {
            return this.config.workspace.recentProjects.filter(path => existsSync(path));
        });

        // Performance monitoring
        ipcMain.handle('performance:get-system-info', () => {
            return {
                platform: process.platform,
                arch: process.arch,
                nodeVersion: process.version,
                electronVersion: process.versions.electron,
                chromeVersion: process.versions.chrome,
                memory: {
                    total: process.memoryUsage(),
                    system: process.getSystemMemoryInfo()
                }
            };
        });

        // Window controls
        ipcMain.handle('window:minimize', () => {
            this.mainWindow?.minimize();
        });

        ipcMain.handle('window:maximize', () => {
            if (this.mainWindow?.isMaximized()) {
                this.mainWindow.unmaximize();
            } else {
                this.mainWindow?.maximize();
            }
        });

        ipcMain.handle('window:close', () => {
            this.mainWindow?.close();
        });

        ipcMain.handle('window:toggle-fullscreen', () => {
            const isFullScreen = this.mainWindow?.isFullScreen() ?? false;
            this.mainWindow?.setFullScreen(!isFullScreen);
        });

        // Settings management
        ipcMain.handle('settings:update', (_, updates: Partial<AppConfig>) => {
            this.config = { ...this.config, ...updates };
            this.saveConfig();
            return this.config;
        });

        console.log('✅ IPC handlers setup complete');
    }

    private createApplicationMenu(): void {
        const template: Electron.MenuItemConstructorOptions[] = [
            {
                label: 'File',
                submenu: [
                    {
                        label: 'New Project',
                        accelerator: 'CmdOrCtrl+N',
                        click: () => this.sendToRenderer('menu:new-project')
                    },
                    {
                        label: 'Open Project',
                        accelerator: 'CmdOrCtrl+O',
                        click: () => this.sendToRenderer('menu:open-project')
                    },
                    {
                        label: 'Save Project',
                        accelerator: 'CmdOrCtrl+S',
                        click: () => this.sendToRenderer('menu:save-project')
                    },
                    {
                        label: 'Save As...',
                        accelerator: 'CmdOrCtrl+Shift+S',
                        click: () => this.sendToRenderer('menu:save-as')
                    },
                    { type: 'separator' },
                    {
                        label: 'Import Assets',
                        accelerator: 'CmdOrCtrl+I',
                        click: () => this.sendToRenderer('menu:import-assets')
                    },
                    {
                        label: 'Export Project',
                        accelerator: 'CmdOrCtrl+E',
                        click: () => this.sendToRenderer('menu:export-project')
                    },
                    { type: 'separator' },
                    {
                        label: 'Recent Projects',
                        submenu: this.createRecentProjectsMenu()
                    },
                    { type: 'separator' },
                    {
                        label: 'Exit',
                        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                        click: () => app.quit()
                    }
                ]
            },
            {
                label: 'Edit',
                submenu: [
                    {
                        label: 'Undo',
                        accelerator: 'CmdOrCtrl+Z',
                        click: () => this.sendToRenderer('edit:undo')
                    },
                    {
                        label: 'Redo',
                        accelerator: 'CmdOrCtrl+Shift+Z',
                        click: () => this.sendToRenderer('edit:redo')
                    },
                    { type: 'separator' },
                    {
                        label: 'Cut',
                        accelerator: 'CmdOrCtrl+X',
                        click: () => this.sendToRenderer('edit:cut')
                    },
                    {
                        label: 'Copy',
                        accelerator: 'CmdOrCtrl+C',
                        click: () => this.sendToRenderer('edit:copy')
                    },
                    {
                        label: 'Paste',
                        accelerator: 'CmdOrCtrl+V',
                        click: () => this.sendToRenderer('edit:paste')
                    },
                    {
                        label: 'Duplicate',
                        accelerator: 'CmdOrCtrl+D',
                        click: () => this.sendToRenderer('edit:duplicate')
                    },
                    {
                        label: 'Delete',
                        accelerator: 'Delete',
                        click: () => this.sendToRenderer('edit:delete')
                    },
                    { type: 'separator' },
                    {
                        label: 'Select All',
                        accelerator: 'CmdOrCtrl+A',
                        click: () => this.sendToRenderer('edit:select-all')
                    }
                ]
            },
            {
                label: 'View',
                submenu: [
                    {
                        label: 'Viewport Layout',
                        submenu: [
                            {
                                label: 'Single View',
                                click: () => this.sendToRenderer('view:layout-single')
                            },
                            {
                                label: 'Two Views',
                                click: () => this.sendToRenderer('view:layout-dual')
                            },
                            {
                                label: 'Four Views',
                                click: () => this.sendToRenderer('view:layout-quad')
                            }
                        ]
                    },
                    { type: 'separator' },
                    {
                        label: 'Show Grid',
                        accelerator: 'G',
                        type: 'checkbox',
                        checked: true,
                        click: () => this.sendToRenderer('view:toggle-grid')
                    },
                    {
                        label: 'Show Wireframe',
                        accelerator: 'W',
                        type: 'checkbox',
                        click: () => this.sendToRenderer('view:toggle-wireframe')
                    },
                    {
                        label: 'Show Performance Stats',
                        accelerator: 'F3',
                        type: 'checkbox',
                        click: () => this.sendToRenderer('view:toggle-stats')
                    },
                    { type: 'separator' },
                    {
                        label: 'Fullscreen',
                        accelerator: 'F11',
                        click: () => this.mainWindow?.setFullScreen(!this.mainWindow.isFullScreen())
                    }
                ]
            },
            {
                label: 'Tools',
                submenu: [
                    {
                        label: 'Asset Browser',
                        accelerator: 'CmdOrCtrl+B',
                        click: () => this.sendToRenderer('tools:asset-browser')
                    },
                    {
                        label: 'Material Editor',
                        accelerator: 'CmdOrCtrl+M',
                        click: () => this.sendToRenderer('tools:material-editor')
                    },
                    {
                        label: 'Animation Timeline',
                        accelerator: 'CmdOrCtrl+T',
                        click: () => this.sendToRenderer('tools:animation-timeline')
                    },
                    {
                        label: 'Physics Debugger',
                        accelerator: 'CmdOrCtrl+P',
                        click: () => this.sendToRenderer('tools:physics-debugger')
                    },
                    {
                        label: 'Performance Profiler',
                        accelerator: 'CmdOrCtrl+F3',
                        click: () => this.sendToRenderer('tools:performance-profiler')
                    }
                ]
            },
            {
                label: 'VR/AR',
                submenu: [
                    {
                        label: 'Enter VR Mode',
                        accelerator: 'CmdOrCtrl+R',
                        click: () => this.sendToRenderer('xr:enter-vr')
                    },
                    {
                        label: 'Enter AR Mode',
                        accelerator: 'CmdOrCtrl+Alt+R',
                        click: () => this.sendToRenderer('xr:enter-ar')
                    },
                    { type: 'separator' },
                    {
                        label: 'XR Settings',
                        click: () => this.sendToRenderer('xr:settings')
                    }
                ]
            },
            {
                label: 'Help',
                submenu: [
                    {
                        label: 'Documentation',
                        click: () => shell.openExternal('https://vrstudio.dev/docs')
                    },
                    {
                        label: 'Tutorials',
                        click: () => shell.openExternal('https://vrstudio.dev/tutorials')
                    },
                    {
                        label: 'Community',
                        click: () => shell.openExternal('https://community.vrstudio.dev')
                    },
                    { type: 'separator' },
                    {
                        label: 'Report Bug',
                        click: () => shell.openExternal('https://github.com/vrstudio/issues')
                    },
                    {
                        label: 'Feature Request',
                        click: () => shell.openExternal('https://github.com/vrstudio/issues/new?template=feature_request.md')
                    },
                    { type: 'separator' },
                    {
                        label: 'About VR Studio Pro',
                        click: () => this.showAboutDialog()
                    }
                ]
            }
        ];

        // macOS specific menu adjustments
        if (process.platform === 'darwin') {
            template.unshift({
                label: app.getName(),
                submenu: [
                    {
                        label: `About ${app.getName()}`,
                        click: () => this.showAboutDialog()
                    },
                    { type: 'separator' },
                    {
                        label: 'Preferences',
                        accelerator: 'Cmd+,',
                        click: () => this.sendToRenderer('menu:preferences')
                    },
                    { type: 'separator' },
                    {
                        label: 'Hide VR Studio Pro',
                        accelerator: 'Cmd+H',
                        role: 'hide'
                    },
                    {
                        label: 'Hide Others',
                        accelerator: 'Cmd+Alt+H',
                        role: 'hideothers'
                    },
                    {
                        label: 'Show All',
                        role: 'unhide'
                    },
                    { type: 'separator' },
                    {
                        label: 'Quit',
                        accelerator: 'Cmd+Q',
                        role: 'quit'
                    }
                ]
            });
        }

        const menu = Menu.buildFromTemplate(template);
        Menu.setApplicationMenu(menu);

        console.log('✅ Application menu created');
    }

    private createRecentProjectsMenu(): Electron.MenuItemConstructorOptions[] {
        const recentProjects = this.config.workspace.recentProjects.filter(path => existsSync(path));
        
        if (recentProjects.length === 0) {
            return [
                {
                    label: 'No recent projects',
                    enabled: false
                }
            ];
        }

        return recentProjects.map(projectPath => ({
            label: projectPath.split('/').pop() || projectPath,
            click: () => this.sendToRenderer('menu:open-recent', projectPath)
        }));
    }

    private sendToRenderer(channel: string, ...args: any[]): void {
        if (this.mainWindow) {
            this.mainWindow.webContents.send(channel, ...args);
        }
    }

    private async showAboutDialog(): Promise<void> {
        if (this.mainWindow) {
            await dialog.showMessageBox(this.mainWindow, {
                type: 'info',
                title: `About VR Studio Pro`,
                message: `VR Studio Pro v${this.appVersion}`,
                detail: [
                    'Professional VR/AR Development Environment',
                    '',
                    'Built with modern web technologies:',
                    '• Electron for cross-platform desktop apps',
                    '• WebGL2/WebGPU for high-performance graphics',
                    '• Advanced physics and audio simulation',
                    '• Professional-grade asset pipeline',
                    '',
                    'Copyright © 2024 VR Studio Pro Team',
                    'Licensed under MIT License'
                ].join('\n'),
                buttons: ['OK']
            });
        }
    }

    private getAppIcon(): string {
        const iconPath = join(__dirname, '../assets/icons');
        
        switch (process.platform) {
            case 'win32':
                return join(iconPath, 'icon.ico');
            case 'darwin':
                return join(iconPath, 'icon.icns');
            default:
                return join(iconPath, 'icon.png');
        }
    }

    private setupAutoUpdater(): void {
        // Auto-updater implementation would go here
        // For now, just log that it's enabled
        console.log('🔄 Auto-updater enabled (not implemented)');
    }

    public getMainWindow(): BrowserWindow | null {
        return this.mainWindow;
    }
}

// Global reference to prevent garbage collection
let vrstudioApp: VRStudioProApp;

// Initialize the application
app.setName('VR Studio Pro');
vrstudioApp = new VRStudioProApp();

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        // Someone tried to run a second instance, focus our window instead
        const mainWindow = vrstudioApp.getMainWindow();
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });
}