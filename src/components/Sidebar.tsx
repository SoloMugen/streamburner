import { Home, Download, Library, Settings, Tv, Play } from 'lucide-react'

type Provider = 'crunchyroll' | 'netflix' | 'amazon'
type View = 'home' | 'downloads' | 'library' | 'settings'

interface SidebarProps {
    activeProvider: Provider
    onProviderChange: (provider: Provider) => void
    activeView: View
    onViewChange: (view: View) => void
}

const platforms = [
    { id: 'crunchyroll', icon: Tv, label: 'Crunchyroll' },
    { id: 'netflix', icon: Play, label: 'Netflix' },
    { id: 'amazon', icon: Home, label: 'Prime Video' },
]

const mainNav = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'downloads', icon: Download, label: 'Downloads' },
    { id: 'library', icon: Library, label: 'Library' },
]

export function Sidebar({ activeProvider, onProviderChange, activeView, onViewChange }: SidebarProps) {
    return (
        <div className="w-64 h-full glass border-r border-white/5 flex flex-col p-4 z-40">
            <div className="flex items-center gap-3 px-2 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                    <Download size={24} className="text-white" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                    StreamBurner
                </span>
            </div>

            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 mb-4 px-4">
                Platforms
            </div>

            <div className="space-y-2 mb-8 text-sm">
                {platforms.map((item) => {
                    const Icon = item.icon
                    const isActive = activeProvider === item.id

                    return (
                        <button
                            key={item.id}
                            onClick={() => onProviderChange(item.id as Provider)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                                    ? 'bg-primary/20 text-primary-light border border-primary/20 shadow-inner'
                                    : 'text-white/40 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    )
                })}
            </div>

            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 mb-4 px-4">
                Navigation
            </div>

            <nav className="flex-1 space-y-2 text-sm">
                {mainNav.map((item) => {
                    const Icon = item.icon
                    const isActive = activeView === item.id

                    return (
                        <button
                            key={item.id}
                            onClick={() => onViewChange(item.id as View)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                                    ? 'bg-white/10 text-white border border-white/5'
                                    : 'text-white/40 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    )
                })}
            </nav>

            <div className="mt-auto pt-4 border-t border-white/5">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all text-sm">
                    <Settings size={20} />
                    <span className="font-medium">Settings</span>
                </button>
            </div>
        </div>
    )
}
