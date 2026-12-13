# MemoryBook AI

> **Turn Your Travel Memories into Beautiful Hardcover Books.**

MemoryBook AI is a local-first, AI-powered Travel PhotoBook SaaS built with **Next.js (App Router)**, **React-Konva**, **FastAPI**, **SQLite**, **OpenCV/Pillow/ImageHash**, **ReportLab**, and **Ollama** (Llama 3.2 + SmolVLM/Florence-2 abstraction). Zero paid services or API keys required.

---

## Folder Structure

```text
TripBook/
├── frontend/               # Next.js App Router, TailwindCSS, Framer Motion, React-Konva, Zustand
├── backend/                # FastAPI, SQLite, AI & Image Processing pipelines, ReportLab PDF
├── shared/                 # Shared TypeScript contracts & design constants
├── templates/              # 14 JSON book templates (Japan, Paris, Italy, Switzerland, etc.)
├── uploads/                # Uploaded photos & generated thumbnails (per project)
├── generated_books/        # Print-ready 300-DPI PDF exports
├── database/               # Local SQLite database (memorybook.db)
├── docs/                   # Architecture & extensibility documentation
├── assets/                 # Sample travel photo placeholders
├── .env.example            # Environment configuration template
└── docker-compose.yml      # Optional containerized local run
```

---

## Quick Start (Local Development)

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On first startup, the backend automatically:
- Initializes `database/memorybook.db` with all 9 tables (`Users`, `Projects`, `Photos`, `Templates`, `Pages`, `Books`, `Orders`, `Logs`, `AIResults`)
- Syncs all 14 JSON templates from `templates/`
- Generates sample travel photos in `assets/sample_photos/` and seeds the **Autumn in Kyoto** demo project & book

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

### 3. Optional Local AI (Ollama)

To enable live local LLM storytelling and vision captions:

```bash
ollama pull llama3.2
ollama pull smolvlm
ollama serve
```

If Ollama is not running, MemoryBook AI automatically uses its deterministic offline storytelling & captioning fallback so every workflow continues smoothly.

---

## Key Features

- **3-Step Book Wizard**: Trip metadata (`react-hook-form`), 14 country/style templates, 5 print sizes (`A4`, `Square`, `Landscape`, `Portrait`, `Hardcover`), drag-and-drop + folder upload.
- **AI Photo Curation**: Perceptual hash duplicate removal (`imagehash`), Variance of Laplacian blur detection (`cv2`), EXIF sorting, brightness & dominant color histograms, OpenCV face detection, and quality scoring.
- **AI Auto Layout & Story**: Orientation-matched slot assignment, color balancing, face-safe framing, timeline generation, destination map placeholder, and editable travel story chapters.
- **React-Konva Studio**: Drag, resize, rotate, crop-zoom, replace photos, undo/redo (`Ctrl+Z`/`Ctrl+Y`), snap-to-grid, alignment guides, keyboard shortcuts, and layer management.
- **300-DPI Print PDF**: ReportLab PDF export with proportional scaling, embedded fonts, and intelligent JPEG compression.
- **Admin Panel**: Inspect projects, books, templates, AI jobs, logs, storage usage, orders, and configuration.
