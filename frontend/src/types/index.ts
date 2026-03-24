/**
 * Shared domain types for the Transcrib.ia application.
 *
 * Keep all types here to maintain a single source of truth and avoid
 * circular imports between features.
 */

/** Whisper model quality tier selected by the user. */
export type ModelType = 'base' | 'small' | 'turbo';

/** Supported LLM analysis providers. */
export type ProviderType = 'gemini' | 'openai' | 'claude';

/** Serialisable file descriptor stored in localStorage (File blobs cannot be serialised). */
export interface FileMetadata {
  name: string;
  size: number;
  type: string;
}

/** User-configurable LLM provider settings. */
export interface Settings {
  provider: ProviderType;
  /** Per-provider API keys; empty string means the app falls back to the default server key. */
  customKeys: {
    gemini: string;
    openai: string;
    claude: string;
  };
}

/** State shape for the expand-to-fullscreen content modal. */
export interface ModalState {
  open: boolean;
  title: string;
  content: string;
  /** When true the modal body renders the content as Markdown. */
  isMarkdown: boolean;
}

/** Shape of the JSON response returned by the `/api/transcribe` endpoint. */
export interface TranscriptionResponse {
  text: string;
  formatted_text?: string;
}

