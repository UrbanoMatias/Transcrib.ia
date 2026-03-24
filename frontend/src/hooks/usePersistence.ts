import { useState } from 'react';
import { Settings, FileMetadata, ModelType } from '../types';

/** Storage key constants to avoid magic strings scattered across the codebase. */
const KEYS = {
  file: 'transcription_file',
  text: 'transcription_text',
  formatted: 'transcription_formatted',
  model: 'transcription_model',
  settings: 'transcription_settings',
} as const;

/**
 * Manages all user-session state that should survive page refreshes.
 *
 * Each piece of state is initialised from localStorage and kept in sync
 * via `useEffect`. The `clearPersistence` action resets every field and
 * removes the corresponding localStorage entries.
 */
export const usePersistence = () => {
  const [file, setFile] = useState<FileMetadata | null>(() => {
    const saved = localStorage.getItem(KEYS.file);
    return saved ? (JSON.parse(saved) as FileMetadata) : null;
  });

  // File blobs cannot be serialised to localStorage; they reset on reload
  const [fileBlob, setFileBlob] = useState<File | null>(null);

  const [transcription, setTranscription] = useState<string>(
    () => localStorage.getItem(KEYS.text) || '',
  );

  const [formattedText, setFormattedText] = useState<string>(
    () => localStorage.getItem(KEYS.formatted) || '',
  );

  const [model, setModel] = useState<ModelType>(
    () => (localStorage.getItem(KEYS.model) as ModelType) || 'small',
  );

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem(KEYS.settings);
    return saved
      ? (JSON.parse(saved) as Settings)
      : { provider: 'gemini', customKeys: { gemini: '', openai: '', claude: '' } };
  });

  // ── Persistence effects ──────────────────────────────────

  // Sync individual state slices to localStorage on every change
  // Using individual effects keeps each piece of state independent

  const syncFile = (val: FileMetadata | null) => {
    setFile(val);
    if (val) localStorage.setItem(KEYS.file, JSON.stringify(val));
    else localStorage.removeItem(KEYS.file);
  };

  const syncTranscription = (val: string) => {
    setTranscription(val);
    if (val) localStorage.setItem(KEYS.text, val);
    else localStorage.removeItem(KEYS.text);
  };

  const syncFormattedText = (val: string) => {
    setFormattedText(val);
    if (val) localStorage.setItem(KEYS.formatted, val);
    else localStorage.removeItem(KEYS.formatted);
  };

  const syncModel = (val: ModelType) => {
    setModel(val);
    localStorage.setItem(KEYS.model, val);
  };

  const syncSettings = (val: Settings) => {
    setSettings(val);
    localStorage.setItem(KEYS.settings, JSON.stringify(val));
  };

  /** Wipes all session data from both state and localStorage. */
  const clearPersistence = () => {
    syncFile(null);
    setFileBlob(null);
    syncTranscription('');
    syncFormattedText('');
  };

  return {
    file,
    setFile: syncFile,
    fileBlob,
    setFileBlob,
    transcription,
    setTranscription: syncTranscription,
    formattedText,
    setFormattedText: syncFormattedText,
    model,
    setModel: syncModel,
    settings,
    setSettings: syncSettings,
    clearPersistence,
  };
};

