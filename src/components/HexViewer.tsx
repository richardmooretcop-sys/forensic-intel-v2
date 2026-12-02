import { useMemo, useState } from 'react'
import type { EvidenceFile } from '../types'

interface Props {
  file: EvidenceFile | null
  onBack: () => void
}

function toAscii(b: number): string {
  return b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.'
}

export default function HexViewer({ file, onBack }: Props) {
  const [offset, setOffset] = useState(0)
  const bytesPerRow = 16
  const rowsVisible = 24
  const pageSize = bytesPerRow * rowsVisible

  const hexData = useMemo(() => {
    if (!file?.analysis?.hexPreview) return null
    const hex = file.analysis.hexPreview
    const bytes: number[] = []
    for (let i = 0; i < hex.length; i += 2) {
      bytes.push(parseInt(hex.substr(i, 2), 16))
    }
    return bytes
  }, [file])

  if (!file || !hexData) {
    return (
      <div className="px-4 py-16 text-center text-slate-400">
        <p>Select an evidence item and run analysis first</p>
        <button onClick={onBack} className="mt-4 text-cyan-400 underline text-sm">Back</button>
      </div>
    )
  }

  const total = hexData.length
  const maxOffset = Math.max(0, total - pageSize)
  const slice = hexData.slice(offset, offset + pageSize)

  const rows: { addr: string; hex: string[]; ascii: string }[] = []
  for (let i = 0; i < slice.length; i += bytesPerRow) {
    const rowBytes = slice.slice(i, i + bytesPerRow)
    const addr = (offset + i).toString(16).padStart(8, '0')
    const hex = rowBytes.map((b) => b.toString(16).padStart(2, '0'))
    const ascii = rowBytes.map(toAscii).join('')
    rows.push({ addr, hex, ascii })
  }

  return (
    <div className="px-2 py-3 space-y-3">
      <div className="flex items-center gap-2 px-1">
        <button onClick={onBack} className="text-cyan-400 text-sm px-2 py-1 -ml-1">← Back</button>
        <h2 className="font-medium text-slate-100 truncate flex-1 text-sm">{file.name}</h2>
      </div>

      <p className="text-xs text-slate-500 px-1">
        Showing first 4 KB preview · offset {offset.toString(16).padStart(4, '0')}h
      </p>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="hex-scroll overflow-x-auto">
          <table className="w-full text-[11px] font-mono leading-5">
            <tbody>
              {rows.map((row) => (
                <tr key={row.addr} className="hover:bg-slate-800/50">
                  <td className="px-2 py-0.5 text-slate-500 select-none whitespace-nowrap">{row.addr}</td>
                  <td className="px-1 py-0.5 text-cyan-300/90 tracking-wider whitespace-nowrap">
                    {row.hex.join(' ')}
                  </td>
                  <td className="px-2 py-0.5 text-slate-400 whitespace-nowrap border-l border-slate-800">
                    {row.ascii}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-2 px-1">
        <button
          disabled={offset <= 0}
          onClick={() => setOffset(Math.max(0, offset - pageSize))}
          className="flex-1 py-2.5 rounded-lg bg-slate-800 text-sm disabled:opacity-40"
        >
          ← Prev
        </button>
        <button
          disabled={offset >= maxOffset}
          onClick={() => setOffset(Math.min(maxOffset, offset + pageSize))}
          className="flex-1 py-2.5 rounded-lg bg-slate-800 text-sm disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
