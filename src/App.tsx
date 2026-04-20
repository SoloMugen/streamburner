import { TitleBar } from './components/TitleBar'
import { Sidebar } from './components/Sidebar'
import { DownloadQueue } from './components/DownloadQueue'
import { Search, Download, ExternalLink, Play, Globe, Check } from 'lucide-react'
import { useState, useEffect } from 'react'

type Provider = 'crunchyroll' | 'netflix' | 'amazon'
type View = 'home' | 'downloads' | 'library' | 'settings'

function App() {
  const [provider, setProvider] = useState<Provider>('crunchyroll')
  const [view, setView] = useState<View>('home')
  const [url, setUrl] = useState('')
  const [sessions, setSessions] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const onLoginSuccess = (_: any, p: string) => {
      setSessions(prev => ({ ...prev, [p]: true }))
    }

    if ((window as any).ipcRenderer) {
      (window as any).ipcRenderer.on('login-success', onLoginSuccess)
    }

    return () => {
      if ((window as any).ipcRenderer) {
        (window as any).ipcRenderer.off('login-success', onLoginSuccess)
      }
    }
  }, [])

  const handleLogin = () => {
    (window as any).ipcRenderer.openLoginWindow(provider)
  }

  const handleDownload = () => {
    if (!url) return

    const downloadItem = {
      id: Math.random().toString(36).substr(2, 9),
      title: url.split('/').pop() || 'Unknown Video',
      provider: provider,
      videoUrl: url,
      status: 'queued',
      progress: 0,
      quality: '1080p',
      outputPath: ''
    };

    (window as any).ipcRenderer.send('start-download', downloadItem)
    setView('downloads')
    setUrl('')
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background text-white selection:bg-primary/30">
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeProvider={provider}
          onProviderChange={setProvider}
          activeView={view}
          onViewChange={setView}
        />

        <main className="flex-1 overflow-y-auto p-8 relative">
          {/* Background Ambient Glow */}
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] pointer-events-none rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[100px] pointer-events-none rounded-full" />

          {view === 'home' && (
            <>
              <header className="mb-10 relative z-10">
                <h1 className="text-4xl font-bold mb-2">Welcome to StreamBurner</h1>
                <p className="text-white/40 text-lg">Ready to download from <span className="text-primary-light capitalize">{provider}</span></p>
              </header>

              <section className="max-w-3xl relative z-10 mb-12">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-focus-within:duration-200"></div>
                  <div className="relative flex items-center bg-surface border border-white/5 rounded-2xl p-2 pl-4 shadow-2xl overflow-hidden">
                    <Search className="text-white/20 mr-3" size={20} />
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder={`Paste ${provider} video or series URL here...`}
                      className="flex-1 bg-transparent border-none outline-none text-lg text-white placeholder:text-white/20"
                    />
                    <button
                      onClick={handleDownload}
                      className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-light hover:to-primary text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ml-2"
                    >
                      <Download size={18} />
                      Analyze
                    </button>
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    onClick={handleLogin}
                    disabled={sessions[provider]}
                    className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all px-4 py-2 rounded-lg border shadow-lg ${sessions[provider]
                      ? 'text-green-400 bg-green-500/10 border-green-500/20'
                      : 'text-primary-light/60 hover:text-primary-light bg-white/5 border-white/5 hover:border-primary-light/20'
                      }`}
                  >
                    {sessions[provider] ? <Check size={14} /> : <Globe size={14} />}
                    {sessions[provider] ? `${provider} Session Active` : `One-Click Login to ${provider}`}
                  </button>
                  <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/30 hover:text-white transition-colors px-4 py-2">
                    <ExternalLink size={14} />
                    Help
                  </button>
                </div>
              </section>

              <section className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Featured Content</h2>
                  <button className="text-primary-light text-sm font-medium hover:underline">View All</button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="group relative aspect-video rounded-2xl overflow-hidden glass-card transition-all duration-500 hover:scale-[1.02] cursor-pointer">
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
                      <img
                        src={`https://images.unsplash.com/photo-1541562232579-512a21359920?q=80&w=600&auto=format&fit=crop`}
                        alt="Anime Poster"
                        className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-500"
                      />
                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="font-bold text-lg leading-tight mb-1">Epic Adventure Title {i}</h3>
                        <p className="text-white/40 text-xs truncate">Action, Adventure, Supernatural</p>
                      </div>
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                          <Play size={16} fill="currentColor" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {view === 'downloads' && (
            <div className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-10">
                <h1 className="text-4xl font-bold mb-2">Active Downloads</h1>
                <p className="text-white/40 text-lg">Manage and monitor your ongoing tasks</p>
              </header>
              <DownloadQueue />
            </div>
          )}

          {view === 'library' && (
            <div className="flex flex-col items-center justify-center h-full opacity-20 relative z-10">
              <Play size={64} className="mb-4" />
              <p className="text-xl font-bold">Your library is empty</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
