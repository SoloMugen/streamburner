import { Minus, Square, X, Maximize2 } from 'lucide-react'
import { useState } from 'react'

export function TitleBar() {
    const [isMaximized, setIsMaximized] = useState(false)

    const handleMinimize = () => {
        (window as any).ipcRenderer.minimize()
    }

    const handleMaximize = () => {
        (window as any).ipcRenderer.maximize()
        setIsMaximized(!isMaximized)
    }

    const handleClose = () => {
        (window as any).ipcRenderer.close()
    }

    return (
        <div className="h-10 w-full flex items-center justify-between glass drag-region border-b border-white/5 select-none z-50">
            <div className="flex items-center px-4 gap-2">
                <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-widest text-white/40">StreamBurner v1.0</span>
            </div>

            <div className="flex h-full no-drag">
                <button
                    onClick={handleMinimize}
                    className="px-4 flex items-center justify-center hover:bg-white/5 transition-colors"
                >
                    <Minus size={14} className="text-white/60" />
                </button>
                <button
                    onClick={handleMaximize}
                    className="px-4 flex items-center justify-center hover:bg-white/5 transition-colors"
                >
                    {isMaximized ? (
                        <Square size={12} className="text-white/60" />
                    ) : (
                        <Maximize2 size={12} className="text-white/60" />
                    )}
                </button>
                <button
                    onClick={handleClose}
                    className="px-4 flex items-center justify-center hover:bg-accent/80 transition-colors"
                >
                    <X size={14} className="text-white/60" />
                </button>
            </div>
        </div>
    )
}
