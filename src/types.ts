export interface EvidenceFile {
  id: string
  name: string
  size: number
  type: string
  lastModified: number
  addedAt: number
  hash?: string
  analysis?: AnalysisResult
}

export interface AnalysisResult {
  magic: MagicResult
  entropy: EntropyResult
  strings: StringsResult
  findings: Finding[]
  hexPreview: string
}

export interface MagicResult {
  mime: string
  extension: string
  description: string
  confidence: 'high' | 'medium' | 'low'
  magicBytes: string
}

export interface EntropyResult {
  overall: number
  rating: 'very_low' | 'low' | 'medium' | 'high' | 'very_high' | 'extreme'
  blocks: { offset: number; entropy: number }[]
  interpretation: string
}

export interface StringsResult {
  total: number
  interesting: InterestingString[]
  sample: string[]
}

export interface InterestingString {
  value: string
  type: 'url' | 'email' | 'ip' | 'path' | 'credential' | 'base64' | 'hex' | 'other'
  offset?: number
}

export interface Finding {
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical'
  title: string
  detail: string
  category: string
}

export type Tab = 'upload' | 'evidence' | 'analyze' | 'hex' | 'case'
