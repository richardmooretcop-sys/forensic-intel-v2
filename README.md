# Forensic Intel v2

**Professional Tier-1 browser-local forensic evidence triage tool.**  
Mobile-first · Pure client-side · Nothing ever leaves the device.

---

## Deploy in 60 seconds (recommended)

1. Open **https://vercel.com/new**
2. Import the repository `richardmooretcop-sys/forensic-intel-v2`
3. Leave every setting at the default (Vite is auto-detected)
4. Click **Deploy**

You will receive a live URL (e.g. `https://forensic-intel-v2-xxxx.vercel.app`).  
Open that URL on your iPhone → upload files → see full analysis results immediately.

---

## Features

- **Native iPhone file picker** (Photos, Files, iCloud Drive)
- **Magic-byte signature detection** with confidence levels
- **Shannon entropy** + rolling entropy chart
- **Intelligent string extraction** (URLs, IPs, emails, paths, credentials, base64, hex)
- **Automatic findings** with severity (high / medium / info)
- **Hex + ASCII viewer** (first 4 KB preview)
- **Case / evidence management** stored only in IndexedDB
- Fully responsive with safe-area support and large touch targets
- 50 MB per-file safety limit for browser stability

## Privacy & Scope

- All analysis runs entirely in the browser
- Files are **never uploaded** to any server
- Evidence lives only in the current browser’s IndexedDB
- Clear all data at any time from the Case tab
- This is a **triage tool**, not a full forensic lab or chain-of-custody system

## Local development

```bash
npm install
npm run dev
```

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 4
- Recharts · idb · spark-md5

## License

MIT
