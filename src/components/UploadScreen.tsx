import { useRef } from 'react'

interface Props {
  onFiles: (files: FileList | File[]) => void
  busy: boolean
}

export default function UploadScreen({ onFiles, busy }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files)
  }

  return (
    <div className="px-4 py-6 space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className="border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center bg-slate-900/50 active:border-cyan-500 transition-colors"
      >
        <div className="text-4xl mb-3">📁</div>
        <p className="text-slate-200 font-medium mb-1">Drop files here</p>
        <p className="text-sm text-slate-400 mb-5">or pick from Photos / Files / iCloud</p>
        <button
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="w-full max-w-xs mx-auto py-3.5 px-6 rounded-xl bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white font-semibold text-base disabled:opacity-50 transition-colors"
        >
          {busy ? 'Processing…' : 'Choose Files'}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && onFiles(e.target.files)}
        />
      </div>

      <div className="space-y-3 text-sm text-slate-400">
        <h2 className="text-slate-200 font-medium">What you get</h2>
        <ul className="space-y-2">
          <li className="flex gap-2"><span className="text-cyan-400">•</span> Magic-byte file type detection</li>
          <li className="flex gap-2"><span className="text-cyan-400">•</span> Shannon entropy + per-block chart</li>
          <li className="flex gap-2"><span className="text-cyan-400">•</span> String extraction (URLs, emails, paths, credentials)</li>
          <li className="flex gap-2"><span className="text-cyan-400">•</span> Findings triage + severity</li>
          <li className="flex gap-2"><span className="text-cyan-400">•</span> Hex viewer with ASCII sidebar</li>
          <li className="flex gap-2"><span className="text-cyan-400">•</span> Local case store (IndexedDB) — nothing leaves the device</li>
        </ul>
      </div>

      <p className="text-xs text-slate-500 text-center pt-4">
        Max recommended file size ≈ 50 MB. Analysis is pure client-side.
      </p>
    </div>
  )
}
