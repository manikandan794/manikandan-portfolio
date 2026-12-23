# MANIKANDAN S — Interactive Developer Portfolio

An editorial, motion-driven developer portfolio built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **Motion**, and **Web3Forms**.

## Modules (`01` – `08`)

| Module | Section | Highlights |
| :--- | :--- | :--- |
| **01** | **Home (`#top`)** | Editorial outlined typography intro, cut-out portrait depth composition, interactive 3D hardcover book preview, self-typing letter with wax seal, and magnetic social profile bar. |
| **02** | **About (`#about`)** | Notebook-ruled biography (`Courier Prime`), marker highlighter, verified academic/training badges, graphite portrait, and multi-format resume menu (`PDF`, `DOCX`, `TXT`, `PNG` + Canvas PDF viewer). |
| **03** | **Projects (`#projects`)** | Scroll- and swipe-driven 3D hardcover portfolio book featuring realistic 18-strip page curl physics and single-leaf mobile reading mode. |
| **04** | **Achievements (`#achievements`)** | Dynamic build-time image manifest pipeline (`scripts/generate-achievements-manifest.mjs` + `sharp`) powering a balanced 3D orbital showcase, pinch-zoom Lightbox, and full archival gallery. |
| **05** | **Technical Skills (`#skills`)** | Interactive 3-layer Three.js orbital visualization transparently separating personally learned core skills, AI-assisted stack technologies, and tooling. |
| **06** | **Certificates (`#certificates`)** | Interactive brass picture-rail gallery with pendulum wire physics, 3D front/back card flip, zoom/pan viewer, and verification links. |
| **07** | **Education & Training (`#education`)** | Interactive 3D architectural ascending platforms (Pallivasal School, RRASE College of Engineering, NxtWave Academy, QSpiders) with touch-friendly mobile controls and document previews. |
| **08** | **Contact (`#contact`)** | Web3Forms integration with `Reply-To`, strict input validation, honeypot spam protection, and official LinkedIn, GitHub, and Instagram profile cards. |

---

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS v4, shadcn/ui primitives
- **3D & Animation:** `three`, `@react-three/fiber`, `@react-three/drei`, `motion/react`
- **Icons & Utilities:** `lucide-react`, `pdfjs-dist`, `sharp` (build-time WebP & manifest processing)
- **Contact Delivery:** Web3Forms (`https://api.web3forms.com/submit`)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Set VITE_WEB3FORMS_ACCESS_KEY in .env

# 3. Start local development server (127.0.0.1:5173)
npm run dev
```

### Build & Preview

```bash
# Runs automatic achievement image manifest generation + tsc -b + vite build
npm run build

# Preview production dist/ locally
npm run preview
```

---

## Vercel Deployment Configuration

Configure the Vercel project with:

- **Framework Preset:** `Vite`
- **Root Directory:** `./`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`
- **Environment Variables:** Set `VITE_WEB3FORMS_ACCESS_KEY` in Vercel Project Settings.

Production security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `Strict-Transport-Security`) and SPA fallback rewrites are preconfigured in [`vercel.json`](./vercel.json).
