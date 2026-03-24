# Changelog

All notable changes to **Transcrib.ia** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-03-24

### Added
- **Full-Stack Architecture**: First stable release containing React (Frontend) and FastAPI (Backend).
- **Vendor-Agnostic LLM Factory**: Backend abstraction to switch intelligently between `Google Gemini`, `OpenAI`, and `Anthropic Claude`.
- **Whisper Integration**: Deep integration with OpenAI's local Whisper library offering three processing tiers (Tiny, Base, Turbo).
- **Strict Validations**: Frontend pre-flight checks and SweetAlert2 blocking popups before sending requests without valid user API Keys.
- **Data Persistence**: `usePersistence` hook to continuously save and hydrate transcription results via LocalStorage.
- **Clean UI**: Beautiful Glassmorphism-style interface with `framer-motion` page routing animations.
- **PDF Export Engine**: Built-in, invisible cloning mechanism strictly utilizing `html2pdf.js` to render raw or formatted records without visual layout glitches.
- **Copy-to-Clipboard**: Markdown-stripping utility for clean multi-platform text copying.
- **Comprehensive Docs**: Industry-standard READMEs, architecture flows, and `CONTRIBUTING.md`.

### Changed
- Refactored legacy `App.jsx` into a modular, strictly typed TypeScript (`App.tsx`) structure composed of atomic features (`UploadArea`, `ResultView`, `Header`).
- Shifted all Backend logging to Python's robust `import logging` standard rather than implicit `print` functions.

### Fixed
- Fixed CSS collision bugs causing visual overlap during React unmounting transitions (`mode="wait"`).
- Fixed `html2canvas` visual glitch where absolute-positioned hidden PDF templates jumped to static flow during export.

## [0.1.0] - Initial Prototype
- Basic Python scripting to ingest Audio and Video files and transcribe them using PyTorch locally.
- *Sunsetted in favor of the current V1.0 stable application architecture.*

