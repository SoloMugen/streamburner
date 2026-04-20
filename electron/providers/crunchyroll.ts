import { spawn } from 'node:child_process'
import path from 'node:path'
import { BaseProvider, DownloadMetadata } from './types'
import { app, BrowserWindow } from 'electron'

export class CrunchyrollProvider extends BaseProvider {
    readonly id = 'crunchyroll' as const
    readonly name = 'Crunchyroll'

    async search(query: string): Promise<any[]> {
        return []
    }

    async getInfo(url: string): Promise<Partial<DownloadMetadata>> {
        return {
            title: 'Loading anime details...',
            provider: 'crunchyroll',
            videoUrl: url,
        }
    }

    async download(metadata: DownloadMetadata, onProgress: (progress: number) => void): Promise<void> {
        const isPackaged = app.isPackaged
        const binPath = isPackaged
            ? path.join(process.resourcesPath, 'bin/crunchyroll-downloader.exe')
            : path.join(process.cwd(), 'bin', 'crunchyroll-downloader.exe')

        console.log(`[CR] Spawning binary at ${binPath}`)
        // NOTE: In a real architecture, we'd pass this specifically, but for now we'll assume it's available
        // Or we'll modify the engine to pass it.

        return new Promise((resolve, reject) => {
            // We'll need to retrieve the cookie from the session map
            // Since providers are registered in the manager, the manager should ideally pass the session
            // For now, let's look for a global or passed session.

            const session = (metadata as any).session || { etp_rt: 'PLACEHOLDER' }
            const etpRt = session.etp_rt

            const args = [
                '-url', metadata.videoUrl,
                '-etp-rt', etpRt,
                '-video-quality', metadata.quality || '1080p'
            ]

            console.log(`[CR] Running command: ${binPath} ${args.join(' ')}`)

            const child = spawn(binPath, args, {
                cwd: path.join(process.cwd(), 'bin')
            })

            child.stdout.on('data', (data) => {
                const output = data.toString()
                const match = output.match(/(\d+)%/)
                if (match) {
                    onProgress(parseInt(match[1]))
                }
            })

            child.stderr.on('data', (data) => {
                const errorMsg = data.toString();
                console.error(`[CR Error] ${errorMsg}`)
                // Broadcast error message to UI
                const win = BrowserWindow.getAllWindows()[0]
                win?.webContents.send('download-error', { id: metadata.id, message: errorMsg })
            })

            child.on('close', (code) => {
                if (code === 0) {
                    console.log(`[CR] Download finished successfully for ${metadata.id}`)
                    resolve()
                } else {
                    console.error(`[CR] Binary exited with code ${code}`)
                    reject(new Error(`Exit code ${code}`))
                }
            })
        })
    }
}
