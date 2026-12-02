import type { EvidenceFile } from '../types'
import { formatBytes } from '../lib/analyze'

interface Props {
  files: EvidenceFile[]
  onClear: () => void
}

export default function CaseView({ files, onClear }: Props) {
  const totalSize = files.reduce((s, f) => s + f.size, 0)
  const withFindings = files.filter((f) => (f.analysis?.findings?.length || 0) > 0)
  const highSeverity = files.filter((f) =>
    f.analysis?.findings?.some((x) => x.severity === 'high' || x.severity === 'critical')
  )

  return (
    <div className="px-4 py-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">Case summary</h2>
        <p className="text-sm text-slate-400 mt-1">All data stays in this browser (IndexedDB)</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-2xl font-semibold text-cyan-400">{files.length}</p>
          <p className="text-xs text-slate-400 mt-1">Evidence items</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-2xl font-semibold text-slate-100">{formatBytes(totalSize)}</p>
          <p className="text-xs text-slate-400 mt-1">Total size</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-2xl font-semibold text-amber-400">{withFindings.length}</p>
          <p className="text-xs text-slate-400 mt-1">With findings</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-2xl font-semibold text-red-400">{highSeverity.length}</p>
          <p className="text-xs text-slate-400 mt-1">High / critical</p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-3">Evidence list</h3>
          <ul className="space-y-2 text-sm">
            {files.map((f) => (
              <li key={f.id} className="flex justify-between gap-2">
                <span className="truncate text-slate-300">{f.name}</span>
                <span className="flex-shrink-0 text-slate-500">{formatBytes(f.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-4 space-y-3">
        <button
          onClick={onClear}
          disabled={files.length === 0}
          className="w-full py-3 rounded-xl border border-red-900/60 text-red-400 text-sm font-medium disabled:opacity-40 active:bg-red-950/30"
        >
          Clear entire case
        </button>
        <p className="text-xs text-slate-500 text-center leading-relaxed">
          Forensic Intel never uploads your files. Analysis runs entirely in the browser.
          Clearing the case removes all stored evidence from this device.
        </p>
      </div>
    </div>
  )
}
