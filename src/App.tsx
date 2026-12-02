import { useState, useEffect, useCallback } from 'react'
import type { EvidenceFile, Tab } from './types'
import { getAllEvidence, saveEvidence, deleteEvidence, clearAllEvidence } from './lib/db'
import { analyzeFile } from './lib/analyze'
import BottomNav from './components/BottomNav'
import UploadScreen from './components/UploadScreen'
import EvidenceList from './components/EvidenceList'
import AnalyzeView from './components/AnalyzeView'
import HexViewer from './components/HexViewer'
import CaseView from './components/CaseView'

export default function App() {
  const [tab, setTab] = useState<Tab>('upload')
  const [files, setFiles] = useState<EvidenceFile[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const all = await getAllEvidence()
    setFiles(all)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const selected = files.find((f) => f.id === selectedId) || null

  async function handleFiles(fileList: FileList | File[]) {
    setError(null)
    setBusy(true)
    try {
      const arr = Array.from(fileList)
      for (const file of arr) {
        if (file.size > 50 * 1024 * 1024) {
          setError(`${file.name} is larger than 50 MB — skipped for browser safety.`)
          continue
        }
        const id = crypto.randomUUID()
        const base: EvidenceFile = {
          id,
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          lastModified: file.lastModified,
          addedAt: Date.now(),
        }
        const { analysis, hash } = await analyzeFile(file)
        const full: EvidenceFile = { ...base, hash, analysis }
        await saveEvidence(full)
      }
      await refresh()
      setTab('evidence')
    } catch (e: any) {
      setError(e?.message || 'Analysis failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    await deleteEvidence(id)
    if (selectedId === id) setSelectedId(null)
    await refresh()
  }

  async function handleClear() {
    if (!confirm('Clear all evidence from this device? This cannot be undone.')) return
    await clearAllEvidence()
    setSelectedId(null)
    await refresh()
  }

  function openAnalyze(id: string) {
    setSelectedId(id)
    setTab('analyze')
  }

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-slate-950">
      <header
        className="flex-shrink-0 px-4 pt-[max(0.75rem,var(--safe-top))] pb-3 border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-20"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">Forensic Intel</h1>
            <p className="text-xs text-slate-400">Browser-local · nothing uploaded</p>
          </div>
          {busy && (
            <div className="flex items-center gap-2 text-sm text-amber-400">
              <span className="inline-block w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              Analyzing…
            </div>
          )}
        </div>
        {error && (
          <div className="mt-2 text-sm text-red-400 bg-red-950/40 px-3 py-2 rounded-lg">
            {error}
            <button className="ml-2 underline" onClick={() => setError(null)}>dismiss</button>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain pb-24">
        {tab === 'upload' && (
          <UploadScreen onFiles={handleFiles} busy={busy} />
        )}
        {tab === 'evidence' && (
          <EvidenceList
            files={files}
            onOpen={openAnalyze}
            onDelete={handleDelete}
            onClear={handleClear}
          />
        )}
        {tab === 'analyze' && (
          <AnalyzeView
            file={selected}
            onBack={() => setTab('evidence')}
            onHex={() => setTab('hex')}
          />
        )}
        {tab === 'hex' && (
          <HexViewer
            file={selected}
            onBack={() => setTab('analyze')}
          />
        )}
        {tab === 'case' && (
          <CaseView files={files} onClear={handleClear} />
        )}
      </main>

      <BottomNav tab={tab} setTab={setTab} count={files.length} />
    </div>
  )
}
