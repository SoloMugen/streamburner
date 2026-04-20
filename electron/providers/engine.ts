import { CrunchyrollProvider } from './crunchyroll'
import { NetflixProvider, AmazonProvider } from './placeholders'
import { BaseProvider, DownloadMetadata } from './types'
import { BrowserWindow } from 'electron'

export class EngineManager {
    private queue: DownloadMetadata[] = []
    private activeDownloads: Map<string, BaseProvider> = new Map()
    private providers: Map<string, BaseProvider> = new Map()
    private sessions: Map<string, any> = new Map()

    constructor() {
        this.registerProvider(new CrunchyrollProvider())
        this.registerProvider(new NetflixProvider())
        this.registerProvider(new AmazonProvider())
    }

    registerProvider(provider: BaseProvider) {
        this.providers.set(provider.id, provider)
    }

    setSession(provider: string, data: any) {
        this.sessions.set(provider, data)
        console.log(`Session updated for ${provider}`)
    }

    getSession(provider: string) {
        return this.sessions.get(provider)
    }

    addToQueue(item: DownloadMetadata) {
        // Pass session to metadata if available
        const session = this.getSession(item.provider)
        if (session) {
            // We'll handle session usage in the provider
        }

        this.queue.push({ ...item, status: 'queued', progress: 0 })
        this.broadcastState()
        this.processQueue()
    }

    private async processQueue() {
        const next = this.queue.find(item => item.status === 'queued')
        if (next && this.activeDownloads.size < 2) {
            this.startDownload(next)
        }
    }

    private async startDownload(item: DownloadMetadata) {
        const provider = this.providers.get(item.provider)
        if (!provider) {
            item.status = 'failed'
            this.broadcastState()
            return
        }

        item.status = 'downloading'
        this.activeDownloads.set(item.id, provider)
        this.broadcastState()

        try {
            // Pass session to provider during download if needed
            const session = this.getSession(item.provider)
            const metadataWithSession = { ...item, session }

            await provider.download(metadataWithSession as any, (progress: number) => {
                item.progress = progress
                this.broadcastProgress(item.id, progress)
            })
            item.status = 'completed'
            item.progress = 100
        } catch (error) {
            item.status = 'failed'
            console.error(`Download failed: ${error}`)
        } finally {
            this.activeDownloads.delete(item.id)
            this.broadcastState()
            this.processQueue()
        }
    }

    private broadcastState() {
        const win = BrowserWindow.getAllWindows()[0]
        win?.webContents.send('queue-update', this.queue)
    }

    private broadcastProgress(id: string, progress: number) {
        const win = BrowserWindow.getAllWindows()[0]
        win?.webContents.send('download-progress', { id, progress })
    }

    getQueue() {
        return this.queue
    }
}
