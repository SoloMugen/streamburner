import { app, BrowserWindow, shell, ipcMain } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EngineManager } from './providers/engine'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const engine = new EngineManager()

// The __dirname in a bundled app points to the dist-electron folder
process.env.DIST = path.join(__dirname, '../dist')
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public')

let win: BrowserWindow | null

function createWindow() {
    win = new BrowserWindow({
        width: 1200,
        height: 800,
        frame: false,
        titleBarStyle: 'hidden',
        backgroundColor: '#0a0a0a',
        show: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    })

    if (process.env.VITE_DEV_SERVER_URL) {
        win.loadURL(process.env.VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(process.env.DIST!, 'index.html'))
    }

    win.once('ready-to-show', () => {
        win?.show()
    })

    win.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
        if (url.startsWith('https:')) shell.openExternal(url)
        return { action: 'deny' }
    })
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
        win = null
    }
})

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
    }
})

app.whenReady().then(createWindow)

ipcMain.on('open-login-window', (event: any, provider: 'crunchyroll' | 'netflix' | 'amazon') => {
    const loginUrls = {
        crunchyroll: 'https://www.crunchyroll.com/login',
        netflix: 'https://www.netflix.com/login',
        amazon: 'https://www.amazon.com/login',
    }

    const loginWin = new BrowserWindow({
        width: 800,
        height: 600,
        parent: win || undefined,
        modal: true,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
        },
    })

    loginWin.loadURL(loginUrls[provider])

    // Listen for cookie changes or successful login redirection
    loginWin.webContents.on('did-navigate', async (event: any, url: string) => {
        console.log('Login Navigated to:', url)

        // For Crunchyroll, we want the etp_rt cookie
        if (provider === 'crunchyroll') {
            const cookies = await loginWin.webContents.session.cookies.get({ name: 'etp_rt' })
            if (cookies.length > 0) {
                const etpRt = cookies[0].value
                console.log('Successfully captured etp_rt:', etpRt)

                // Store this in the engine manager
                engine.setSession(provider, { etp_rt: etpRt })

                // Notify the renderer that login was successful
                win?.webContents.send('login-success', provider)

                // Close the window after a short delay
                setTimeout(() => {
                    if (!loginWin.isDestroyed()) loginWin.close()
                }, 1500)
            }
        }
    })
})

ipcMain.on('window-close', () => {
    win?.close()
})

ipcMain.on('window-minimize', () => {
    win?.minimize()
})

ipcMain.on('window-maximize', () => {
    if (win?.isMaximized()) {
        win.unmaximize()
    } else {
        win?.maximize()
    }
})

// Download IPC
ipcMain.on('start-download', (event: any, item: any) => {
    engine.addToQueue(item)
})
