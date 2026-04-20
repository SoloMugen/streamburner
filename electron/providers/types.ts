export interface DownloadMetadata {
    id: string
    title: string
    provider: 'crunchyroll' | 'netflix' | 'amazon'
    videoUrl: string
    thumbnailUrl?: string
    status: 'idle' | 'queued' | 'downloading' | 'decrypting' | 'muxing' | 'completed' | 'failed'
    progress: number
    quality?: string
    outputPath: string
}

export abstract class BaseProvider {
    abstract readonly id: string
    abstract readonly name: string

    abstract search(query: string): Promise<any[]>
    abstract getInfo(url: string): Promise<Partial<DownloadMetadata>>
    abstract download(metadata: DownloadMetadata, onProgress: (progress: number) => void): Promise<void>
}
