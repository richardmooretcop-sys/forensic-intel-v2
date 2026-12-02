/**
 * Extract printable strings and classify interesting ones
 */

const URL_RE = /https?:\/\/[^\s"'<>]{4,}/gi
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
const IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g
const PATH_RE = /(?:\/[\w.-]+){2,}|[A-Za-z]:\\(?:[\w.-]+\\)+[\w.-]+/g
const CRED_RE = /(?:password|passwd|pwd|secret|token|api[_-]?key|auth|credential)\s*[=:]\s*["']?[^\s"']{4,}/gi
const BASE64_RE = /(?:[A-Za-z0-9+/]{40,}={0,2})/g
const HEX_RE = /\b(?:[0-9a-fA-F]{2}){16,}\b/g

export function extractStrings(buffer: ArrayBuffer, minLen = 4) {
  const data = new Uint8Array(buffer)
  const strings: string[] = []
  let current = ''

  for (let i = 0; i < data.length; i++) {
    const b = data[i]
    if ((b >= 0x20 && b <= 0x7e) || b === 0x09) {
      current += String.fromCharCode(b)
    } else {
      if (current.length >= minLen) strings.push(current)
      current = ''
    }
  }
  if (current.length >= minLen) strings.push(current)

  for (let i = 0; i < data.length - 1; i += 2) {
    const lo = data[i]
    const hi = data[i + 1]
    if (hi === 0 && lo >= 0x20 && lo <= 0x7e) {
      current += String.fromCharCode(lo)
    } else {
      if (current.length >= minLen) strings.push(current)
      current = ''
    }
  }

  const unique = [...new Set(strings)]
  const interesting: { value: string; type: any }[] = []
  const seen = new Set<string>()

  function add(value: string, type: string) {
    const key = type + '|' + value
    if (seen.has(key) || value.length > 300) return
    seen.add(key)
    interesting.push({ value: value.slice(0, 200), type })
  }

  const joined = unique.join('\n')
  for (const m of joined.matchAll(URL_RE)) add(m[0], 'url')
  for (const m of joined.matchAll(EMAIL_RE)) add(m[0], 'email')
  for (const m of joined.matchAll(IPV4_RE)) add(m[0], 'ip')
  for (const m of joined.matchAll(PATH_RE)) add(m[0], 'path')
  for (const m of joined.matchAll(CRED_RE)) add(m[0], 'credential')
  for (const m of joined.matchAll(BASE64_RE)) {
    if (m[0].length >= 40) add(m[0], 'base64')
  }
  for (const m of joined.matchAll(HEX_RE)) add(m[0], 'hex')

  interesting.sort((a, b) => {
    const order = { credential: 0, url: 1, email: 2, ip: 3, path: 4, base64: 5, hex: 6 }
    return (order[a.type as keyof typeof order] ?? 9) - (order[b.type as keyof typeof order] ?? 9)
  })

  return {
    total: unique.length,
    interesting: interesting.slice(0, 80),
    sample: unique.slice(0, 40),
  }
}
