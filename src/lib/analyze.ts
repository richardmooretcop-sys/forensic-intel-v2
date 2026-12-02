import { detectMagic } from './magic'
import { calculateEntropy } from './entropy'
import { extractStrings } from './strings'
import type { AnalysisResult, Finding } from '../types'
import SparkMD5 from 'spark-md5'

export async function analyzeFile(file: File): Promise<{ analysis: AnalysisResult; hash: string }> {
  const buffer = await file.arrayBuffer()
  const data = new Uint8Array(buffer)

  const spark = new SparkMD5.ArrayBuffer()
  spark.append(buffer)
  const hash = spark.end()

  const magic = detectMagic(buffer)

  const maxEntropyBytes = 8 * 1024 * 1024
  const entropyBuffer = buffer.byteLength > maxEntropyBytes
    ? buffer.slice(0, maxEntropyBytes)
    : buffer
  const entropy = calculateEntropy(entropyBuffer)

  const maxStringsBytes = 4 * 1024 * 1024
  const stringsBuffer = buffer.byteLength > maxStringsBytes
    ? buffer.slice(0, maxStringsBytes)
    : buffer
  const strings = extractStrings(stringsBuffer)

  const previewLen = Math.min(4096, data.length)
  const hexPreview = Array.from(data.slice(0, previewLen))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  const findings: Finding[] = []

  if (entropy.rating === 'extreme' || entropy.rating === 'very_high') {
    findings.push({
      severity: entropy.rating === 'extreme' ? 'high' : 'medium',
      title: 'High entropy detected',
      detail: `Overall Shannon entropy ${entropy.overall.toFixed(3)}. ${entropy.interpretation}`,
      category: 'entropy',
    })
  }

  if (magic.confidence === 'low') {
    findings.push({
      severity: 'info',
      title: 'Unknown file type',
      detail: 'No strong magic signature matched. Treat as opaque binary.',
      category: 'type',
    })
  }

  if (magic.mime === 'application/x-msdownload' || magic.mime === 'application/x-elf') {
    findings.push({
      severity: 'medium',
      title: 'Executable binary',
      detail: `${magic.description}. Review strings and entropy carefully.`,
      category: 'type',
    })
  }

  const creds = strings.interesting.filter((s) => s.type === 'credential')
  if (creds.length > 0) {
    findings.push({
      severity: 'high',
      title: 'Possible credential patterns',
      detail: `Found ${creds.length} string(s) matching password/token/key patterns.`,
      category: 'strings',
    })
  }

  const urls = strings.interesting.filter((s) => s.type === 'url')
  if (urls.length > 0) {
    findings.push({
      severity: 'info',
      title: 'URLs present',
      detail: `${urls.length} URL-like string(s) extracted.`,
      category: 'strings',
    })
  }

  const nameExt = file.name.split('.').pop()?.toLowerCase()
  if (nameExt && magic.extension !== nameExt && magic.confidence === 'high') {
    findings.push({
      severity: 'medium',
      title: 'Extension mismatch',
      detail: `Filename ends with .${nameExt} but content looks like ${magic.extension} (${magic.description}).`,
      category: 'type',
    })
  }

  if (file.size === 0) {
    findings.push({
      severity: 'info',
      title: 'Empty file',
      detail: 'Zero-byte file.',
      category: 'size',
    })
  }

  return {
    hash,
    analysis: {
      magic,
      entropy,
      strings,
      findings,
      hexPreview,
    },
  }
}

export function formatBytes(n: number): string {
  if (n < 1024) return n + ' B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB'
  if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + ' MB'
  return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}
