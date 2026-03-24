# Frontend App - Transcrib.ia

The frontend client of `Transcrib.ia` is a robust Single Page Application (SPA) built with **React**, **TypeScript**, and **Vite**. It provides a "Premium UI" mimicking macOS/Glassmorphism principles while acting as a seamless intermediary to the local AI backend.

## 🗂️ Project Structure

The frontend enforces strict separation of Atomic Components, business Hooks, and Global Styles.

```text
frontend/
├── src/
│   ├── components/ui/       # Extracted atomic UI components (Modal, Button).
│   ├── features/            # Feature-specific bounded contexts:
│   │   ├── transcription/   # Upload zones, Result panels, Header menus.
│   │   └── settings/        # API key management and custom configurations.
│   ├── hooks/               # Custom React patterns (Separation of Logic from View):
│   │   ├── usePersistence.ts# Atomic saving of results into LocalStorage.
│   │   ├── useTranscription.ts # Orchestration of File Uploads & Provider settings.
│   ├── types/               # Global TypeScript Interfaces (Settings, Payload, Model).
│   ├── utils/               # Agnostic tools: HTML2PDF rendering and Text Stripping.
│   ├── App.tsx              # Application Root & Framer Motion routing orchestrator.
│   ├── index.css            # Global Theme Variables, Transitions, CSS Grid layout.
│   └── main.tsx             # DOM mount point.
```

## 🛠️ Required Setup

Inside the `frontend/` directory, simply install the Node dependencies:

```bash
npm install
```

## 🚀 Running the Client Wrapper

Vite provides extremely fast Hot-Module Replacement (HMR). To boot the development client:

```bash
npm run dev
```
The interface is typically served at `http://localhost:5173`. Make sure the python Backend server is running simultaneously to perform actual processing.

## 🛡️ Best Practices & UI Logic

- **Typing Strictness:** Everything flowing through `unknown` `try/catch` and event DOM listeners is strictly typed via the `src/types/index.ts` declarations.
- **Provider Settings:** In `SettingsModal`, users can input custom LLM capabilities (`Anthropic`, `OpenAI`, `Google`). The frontend enforces validation locally with `SweetAlert2` before uploading the file.
- **Persistence First:** Results are written continuously into `window.localStorage` allowing safe page reloads without losing transcriptions. 
- **Graceful Rendering:** Unmount animations are fully coordinated via `framer-motion`'s `<AnimatePresence mode="wait">`. Ensure styling doesn't interrupt `.css` unmount layouts.

