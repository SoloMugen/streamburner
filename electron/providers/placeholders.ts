import { BaseProvider, DownloadMetadata } from './types'

export class NetflixProvider extends BaseProvider {
    readonly id = 'netflix' as const
    readonly name = 'Netflix'

    async search(query: string): Promise<any[]> { return [] }
    async getInfo(url: string): Promise<Partial<DownloadMetadata>> {
        return { title: 'Netflix Content...', provider: 'netflix', videoUrl: url }
    }
    async download(metadata: DownloadMetadata, onProgress: (progress: number) => void): Promise<void> {
        return new Promise((resolve) => {
            let p = 0
            const interval = setInterval(() => {
                p += 5
                onProgress(p)
                if (p >= 100) {
                    clearInterval(interval)
                    resolve()
                }
            }, 500)
        })
    }
}

export class AmazonProvider extends BaseProvider {
    readonly id = 'amazon' as const
    readonly name = 'Amazon Prime'

    async search(query: string): Promise<any[]> { return [] }
    async getInfo(url: string): Promise<Partial<DownloadMetadata>> {
        return { title: 'Prime Video Content...', provider: 'amazon', videoUrl: url }
    }
    async download(metadata: DownloadMetadata, onProgress: (progress: number) => void): Promise<void> {
        return new Promise((resolve) => {
            let p = 0
            const interval = setInterval(() => {
                p += 2
                onProgress(p)
                if (p >= 100) {
                    clearInterval(interval)
                    resolve()
                }
            }, 300)
        })
    }
}
