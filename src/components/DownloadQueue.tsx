import { useState, useEffect } from 'react'
import { Download, CheckCircle, Clock, AlertCircle, Trash2, Play } from 'lucide-react'

export interface DownloadItem {
    id: string
    title: string
    provider: string
    status: 'idle' | 'queued' | 'downloading' | 'decrypting' | 'muxing' | 'completed' | 'failed'
    progress: number
    quality: string
}

export function DownloadQueue() {
    const [items, setItems] = useState<DownloadItem[]>([])

    useEffect(() => {
        // Listen for queue updates
        const onQueueUpdate = (_: any, newQueue: DownloadItem[]) => setItems(newQueue);
        const onProgressUpdate = (_: any, { id, progress }: any) => {
            setItems(prev => prev.map(item => item.id === id ? { ...item, progress } : item))
        };

        (window as any).ipcRenderer.on('queue-update', onQueueUpdate);
        (window as any).ipcRenderer.on('download-progress', onProgressUpdate);

        return () => {
            (window as any).ipcRenderer.off('queue-update', onQueueUpdate);
            (window as any).ipcRenderer.off('download-progress', onProgressUpdate);
        }
    }, [])

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full opacity-20">
                <Download size={64} className="mb-4" />
                <p className="text-xl font-bold">Your queue is empty</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {items.map((item) => (
                <div key={item.id} className="glass-card p-6 rounded-2xl group transition-all duration-300 hover:bg-white/[0.07]">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                                item.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                                    'bg-primary/20 text-primary-light animate-pulse'
                                }`}>
                                {item.status === 'completed' ? <CheckCircle size={24} /> :
                                    item.status === 'failed' ? <AlertCircle size={24} /> :
                                        <Clock size={24} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{item.title}</h3>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary-light/60 px-2 py-0.5 rounded bg-primary/5 border border-primary/10">
                                        {item.provider}
                                    </span>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">
                                        {item.quality}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {item.status === 'completed' && (
                                <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-white">
                                    <Play size={18} fill="currentColor" />
                                </button>
                            )}
                            <button className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-white/40 hover:text-red-400">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                            <span className={item.status === 'failed' ? 'text-red-400' : 'text-white/40'}>
                                {item.status}
                            </span>
                            <span className="text-primary-light">{item.progress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-500 ease-out rounded-full ${item.status === 'completed' ? 'bg-green-500' :
                                    item.status === 'failed' ? 'bg-red-500' :
                                        'bg-gradient-to-r from-primary to-secondary'
                                    }`}
                                style={{ width: `${item.progress}%` }}
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
