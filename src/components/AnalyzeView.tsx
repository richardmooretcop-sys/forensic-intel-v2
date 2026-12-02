import type { EvidenceFile } from '../types'
import { formatBytes } from '../lib/analyze'
import EntropyChart from './EntropyChart'

interface Props {
  file: EvidenceFile | null
  onBack: () => void
  onHex: () => void
}

const sevBadge: Record<string, string> = {
  critical: 'bg-red-600 text-white',
  high: 'bg-red-500/90 text-white',
  medium: 'bg-amber-500/90 text-slate-950',
  low: 'bg-yellow-600/80 text-slate-950',
  info: 'bg-slate-600 text-slate-200',
}

export default function AnalyzeView({ file, onBack, onHex }: Props) {
  if (!file || !file.analysis) {
    return (
      <div className="px-4 py-16 text-center text-slate-400">
        <p>Select an evidence item first</p>
        <button onClick={onBack} className="mt-4 text-cyan-400 underline text-sm">Back to Evidence</button>
      </div>
    )
  }

  const { analysis } = file
  const { magic, entropy, strings, findings } = analysis

  return (
    <div className="px-3 py-4 space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="text-cyan-400 text-sm px-2 py-1 -ml-2">← Back</button>
        <h2 className="font-medium text-slate-100 truncate flex-1">{file.name}</h2>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Size</span>
          <span>{formatBytes(file.size)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Type</span>
          <span className="text-right">{magic.description}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">MIME</span>
          <span className="font-mono text-xs">{magic.mime}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Confidence</span>
          <span className="capitalize">{magic.confidence}</span>
        </div>
        {file.hash && (
          <div className="pt-1 border-t border-slate-800">
            <p className="text-xs text-slate-500">MD5</p>
            <p className="font-mono text-xs break-all text-slate-300">{file.hash}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-slate-500">Magic bytes</p>
          <p className="font-mono text-xs text-slate-300">{magic.magicBytes}</p>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-medium text-slate-200 mb-2">Entropy</h3>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-2xl font-semibold text-cyan-400">{entropy.overall.toFixed(3)}</span>
          <span className="text-sm text-slate-400 capitalize">{entropy.rating.replace('_', ' ')}</span>
        </div>
        <p className="text-xs text-slate-400 mb-3">{entropy.interpretation}</p>
        {entropy.blocks.length > 1 && <EntropyChart blocks={entropy.blocks} />}
      </section>

      {findings.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-3">Findings</h3>
          <ul className="space-y-2.5">
            {findings.map((f, i) => (
              <li key={i} className="flex gap-2">
                <span className={`flex-shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${sevBadge[f.severity] || sevBadge.info}`}>
                  {f.severity}
                </span>
                <div>
                  <p className="text-sm text-slate-100">{f.title}</p>
                  <p className="text-xs text-slate-400">{f.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {strings.interesting.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-2">
            Interesting strings <span className="text-slate-500 font-normal">({strings.interesting.length})</span>
          </h3>
          <ul className="space-y-1.5 max-h-64 overflow-y-auto">
            {strings.interesting.map((s, i) => (
              <li key={i} className="text-xs font-mono break-all">
                <span className="text-cyan-500/80 mr-1.5">[{s.type}]</span>
                <span className="text-slate-300">{s.value}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {strings.sample.length > 0 && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-2">
            String sample <span className="text-slate-500 font-normal">({strings.total} total)</span>
          </h3>
          <ul className="space-y-1 max-h-48 overflow-y-auto text-xs font-mono text-slate-400">
            {strings.sample.map((s, i) => (
              <li key={i} className="truncate">{s}</li>
            ))}
          </ul>
        </section>
      )}

      <button
        onClick={onHex}
        className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-100 font-medium"
      >
        Open Hex Viewer
      </button>
    </div>
  )
}
