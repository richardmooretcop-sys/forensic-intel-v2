/**
 * Lightweight magic-byte file type detection (browser-safe)
 */

interface Signature {
  bytes: number[]
  mask?: number[]
  offset?: number
  mime: string
  ext: string
  desc: string
}

const SIGNATURES: Signature[] = [
  { bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], mime: 'image/png', ext: 'png', desc: 'PNG image' },
  { bytes: [0xff, 0xd8, 0xff], mime: 'image/jpeg', ext: 'jpg', desc: 'JPEG image' },
  { bytes: [0x47, 0x49, 0x46, 0x38], mime: 'image/gif', ext: 'gif', desc: 'GIF image' },
  { bytes: [0x52, 0x49, 0x46, 0x46], mime: 'image/webp', ext: 'webp', desc: 'WebP / RIFF container' },
  { bytes: [0x25, 0x50, 0x44, 0x46], mime: 'application/pdf', ext: 'pdf', desc: 'PDF document' },
  { bytes: [0x50, 0x4b, 0x03, 0x04], mime: 'application/zip', ext: 'zip', desc: 'ZIP archive (or Office/OpenDocument)' },
  { bytes: [0x50, 0x4b, 0x05, 0x06], mime: 'application/zip', ext: 'zip', desc: 'Empty ZIP archive' },
  { bytes: [0x1f, 0x8b, 0x08], mime: 'application/gzip', ext: 'gz', desc: 'GZIP compressed' },
  { bytes: [0x42, 0x5a, 0x68], mime: 'application/x-bzip2', ext: 'bz2', desc: 'BZIP2 compressed' },
  { bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c], mime: 'application/x-7z-compressed', ext: '7z', desc: '7-Zip archive' },
  { bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07], mime: 'application/x-rar-compressed', ext: 'rar', desc: 'RAR archive' },
  { bytes: [0x7f, 0x45, 0x4c, 0x46], mime: 'application/x-elf', ext: 'elf', desc: 'ELF executable' },
  { bytes: [0x4d, 0x5a], mime: 'application/x-msdownload', ext: 'exe', desc: 'Windows PE executable / DLL' },
  { bytes: [0xca, 0xfe, 0xba, 0xbe], mime: 'application/java-vm', ext: 'class', desc: 'Java class file' },
  { bytes: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], mime: 'application/x-ole-storage', ext: 'doc', desc: 'OLE Compound Document (old Office)' },
  { bytes: [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], mime: 'video/mp4', ext: 'mp4', desc: 'MP4 / QuickTime container' },
  { bytes: [0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70], mime: 'video/mp4', ext: 'mp4', desc: 'MP4 container' },
  { bytes: [0x1a, 0x45, 0xdf, 0xa3], mime: 'video/webm', ext: 'webm', desc: 'Matroska / WebM' },
  { bytes: [0x49, 0x44, 0x33], mime: 'audio/mpeg', ext: 'mp3', desc: 'MP3 audio (ID3)' },
  { bytes: [0xff, 0xfb], mime: 'audio/mpeg', ext: 'mp3', desc: 'MP3 audio' },
  { bytes: [0x66, 0x4c, 0x61, 0x43], mime: 'audio/flac', ext: 'flac', desc: 'FLAC audio' },
  { bytes: [0x4f, 0x67, 0x67, 0x53], mime: 'audio/ogg', ext: 'ogg', desc: 'Ogg container' },
  { bytes: [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33], mime: 'application/x-sqlite3', ext: 'db', desc: 'SQLite database' },
  { bytes: [0x00, 0x61, 0x73, 0x6d], mime: 'application/wasm', ext: 'wasm', desc: 'WebAssembly module' },
  { bytes: [0x23, 0x21], mime: 'text/x-script', ext: 'sh', desc: 'Shell script / shebang' },
  { bytes: [0x3c, 0x3f, 0x78, 0x6d, 0x6c], mime: 'application/xml', ext: 'xml', desc: 'XML document' },
  { bytes: [0x3c, 0x68, 0x74, 0x6d, 0x6c], mime: 'text/html', ext: 'html', desc: 'HTML document' },
  { bytes: [0x3c, 0x21, 0x44, 0x4f, 0x43, 0x54, 0x59, 0x50, 0x45], mime: 'text/html', ext: 'html', desc: 'HTML document (DOCTYPE)' },
  { bytes: [0x7b, 0x22], mime: 'application/json', ext: 'json', desc: 'JSON data (likely)' },
  { bytes: [0x7b, 0x0a], mime: 'application/json', ext: 'json', desc: 'JSON data (pretty)' },
]

export function detectMagic(buffer: ArrayBuffer): {
  mime: string
  extension: string
  description: string
  confidence: 'high' | 'medium' | 'low'
  magicBytes: string
} {
  const view = new Uint8Array(buffer.slice(0, 64))
  const hex = Array.from(view.slice(0, 16))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ')

  for (const sig of SIGNATURES) {
    const offset = sig.offset || 0
    if (view.length < offset + sig.bytes.length) continue
    let match = true
    for (let i = 0; i < sig.bytes.length; i++) {
      const mask = sig.mask ? sig.mask[i] : 0xff
      if ((view[offset + i] & mask) !== (sig.bytes[i] & mask)) {
        match = false
        break
      }
    }
    if (match) {
      return {
        mime: sig.mime,
        extension: sig.ext,
        description: sig.desc,
        confidence: 'high',
        magicBytes: hex,
      }
    }
  }

  let printable = 0
  const sample = Math.min(view.length, 512)
  for (let i = 0; i < sample; i++) {
    const b = view[i]
    if ((b >= 0x20 && b <= 0x7e) || b === 0x09 || b === 0x0a || b === 0x0d) printable++
  }
  const ratio = printable / sample
  if (ratio > 0.9) {
    return {
      mime: 'text/plain',
      extension: 'txt',
      description: 'Plain text (high printable ratio)',
      confidence: 'medium',
      magicBytes: hex,
    }
  }

  return {
    mime: 'application/octet-stream',
    extension: 'bin',
    description: 'Unknown binary data',
    confidence: 'low',
    magicBytes: hex,
  }
}
