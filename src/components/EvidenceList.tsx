import type { EvidenceFile } from '../types'
import { formatBytes } from '../lib/analyze'

interface Props {
  files: EvidenceFile[]
  onOpen: (id: string) => void
  onDelete: (id: string) => void
  onClear: () => void
}

function severityColor(sev?: string) {
  switch (sev) {
    case 'critical':
    case 'high': return 'bg-red-500'
    case 'medium': return 'bg-amber-500'
    case 'low': return 'bg-yellow-600'
    default: return 'bg-slate-600'
  }
}

export default function EvidenceList({ files, onOpen, onDelete, onClear }: Props) {
  if (files.length === 0) {
    return (
      <div className="px-4 py-16 text-center text-slate-400">
        <p className="text-lg mb-2">No evidence yet</p>
        <p className="text-sm">Upload files from the Upload tab</p>
      </div>
    )
  }

  return (
    <div className="px-3 py-4 space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-medium text-slate-300">{files.length} item{files.length === 1 ? '' : 's'}</h2>
        <button onClick={onClear} className="text-xs text-red-400 active:text-red-300">
          Clear all
        </button>
      </div>

      {files.map((f) => {
        const topFinding = f.analysis?.findings?.[0]
        return (
          <div
            key={f.id}
            className="card-press bg-slate-900 border border-slate-800 rounded-xl p-4 active:bg-slate-800/80"
          >
            <button className="w-full text-left" onClick={() => onOpen(f.id)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-100 truncate">{f.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatBytes(f.size)} · {f.analysis?.magic?.description || f.type || 'unknown'}
                  </p>
                </div>
                {topFinding && (
                  <span className={`flex-shrink-0 w-2.5 h-2.5 rounded-full mt-1.5 ${severityColor(topFinding.severity)}`} />
                )}
              </div>
              {f.hash && (
                <p className="text-[10px] text-slate-500 font-mono mt-2 truncate">
                  MD5 {f.hash}
                </p>
              )}
              {f.analysis?.entropy && (
                <p className="text-xs text-slate-400 mt-1">
                  Entropy {f.analysis.entropy.overall.toFixed(2)} · {f.analysis.entropy.rating.replace('_', ' ')}
                </p>
              )}
            </button>
            <div className="flex justify-end mt-2">
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(f.id) }}
                className="text-xs text-slate-500 active:text-red-400 px-2 py-1"
              >
                Remove
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
