# Forensic Intel v2

**Tier-1 browser-local forensic evidence triage tool.**  
Mobile-friendly · Pure client-side · Nothing leaves the device.

## Features

- **File upload** from Photos / Files / iCloud (or drag-drop on desktop)
- **Magic-byte** file type detection
- **Shannon entropy** with per-block chart (Recharts)
- **String extraction** + classification (URLs, emails, IPs, paths, credentials, base64, hex)
- **Findings** with severity levels
- **Hex viewer** with ASCII sidebar (first 4 KB preview)
- **Case management** via IndexedDB (local only)
- Optimized for **iPhone** (safe areas, large touch targets, bottom navigation)

## Quick start (local)

```bash
npm install
npm run dev
```

## Deploy to Vercel (1–2 minutes)

1. Go to https://vercel.com/new
2. Import this repository
3. Leave defaults (Vite is auto-detected)
4. Click **Deploy**

Open the live URL on your phone and start analyzing.

## Privacy

All analysis happens in the browser. Files are never uploaded to any server.  
Evidence is stored only in the browser’s IndexedDB and can be cleared at any time.

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 4
- Recharts (entropy chart)
- idb (IndexedDB)
- spark-md5 (hashing)

## License

MIT — use freely for personal and professional triage work.
