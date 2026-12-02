/**
 * Shannon entropy calculation with sliding-window blocks
 */

export function shannonEntropy(data: Uint8Array): number {
  if (data.length === 0) return 0
  const freq = new Array(256).fill(0)
  for (let i = 0; i < data.length; i++) freq[data[i]]++
  let entropy = 0
  const len = data.length
  for (let i = 0; i < 256; i++) {
    if (freq[i] === 0) continue
    const p = freq[i] / len
    entropy -= p * Math.log2(p)
  }
  return entropy
}

export function calculateEntropy(buffer: ArrayBuffer, blockSize = 1024) {
  const data = new Uint8Array(buffer)
  const overall = shannonEntropy(data)

  const blocks: { offset: number; entropy: number }[] = []
  for (let i = 0; i < data.length; i += blockSize) {
    const slice = data.subarray(i, Math.min(i + blockSize, data.length))
    if (slice.length < 64) break
    blocks.push({ offset: i, entropy: shannonEntropy(slice) })
  }

  let rating: 'very_low' | 'low' | 'medium' | 'high' | 'very_high' | 'extreme'
  let interpretation: string

  if (overall < 1.0) {
    rating = 'very_low'
    interpretation = 'Mostly zeros or highly repetitive data (padding, sparse tables).'
  } else if (overall < 3.5) {
    rating = 'low'
    interpretation = 'Low entropy — structured or text-like content.'
  } else if (overall < 5.5) {
    rating = 'medium'
    interpretation = 'Typical of readable text, source code, or lightly structured data.'
  } else if (overall < 6.8) {
    rating = 'high'
    interpretation = 'High entropy — native code, compressed assets, or mixed content.'
  } else if (overall < 7.5) {
    rating = 'very_high'
    interpretation = 'Very high entropy — strong compression or possible weak encryption / packing.'
  } else {
    rating = 'extreme'
    interpretation = 'Extreme entropy (≥7.5) — likely encrypted, packed, or random data.'
  }

  return { overall, rating, blocks, interpretation }
}
