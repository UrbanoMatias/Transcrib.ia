import React, { useState, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { usePersistence } from './hooks/usePersistence';
import { useTranscription } from './hooks/useTranscription';
import { exportToPDF } from './utils/pdfExport';
import { ModalState } from './types';
import Swal from 'sweetalert2';

// Feature components
import { Header } from './features/transcription/Header';
import { UploadArea } from './features/transcription/UploadArea';
import { ResultView } from './features/transcription/ResultView';
import { Modal } from './components/ui/Modal';
import { SettingsModal } from './features/settings/SettingsModal';

const App: React.FC = () => {
  // ── UI state ─────────────────────────────────────────────
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>({ open: false, title: '', content: '', isMarkdown: false });
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // ── Data / domain hooks ──────────────────────────────────
  const persistence = usePersistence();
  const transcriptionHook = useTranscription({
    model: persistence.model,
    settings: persistence.settings,
    setTranscription: persistence.setTranscription,
    setFormattedText: persistence.setFormattedText,
  });

  // Settings form mirrors the persisted settings; updated on save
  const [settingsForm, setSettingsForm] = useState(persistence.settings);

  // Hidden DOM refs used as PDF render targets
  const pdfTemplateRef = useRef<HTMLDivElement>(null);
  const pdfTemplateRawRef = useRef<HTMLDivElement>(null);

  // Derived flag: true once any transcription data is available
  const isFinished = !!(persistence.transcription || persistence.formattedText);

  // ── Handlers ─────────────────────────────────────────────

  /** Writes text to clipboard and shows a brief success indicator. */
  const copyToClipboard = (text: string, _isMarkdown: boolean, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  /** Delegates PDF export to the shared utility. */
  const handleExport = (type: 'raw' | 'formatted') => {
    exportToPDF(type, pdfTemplateRef, pdfTemplateRawRef, setExporting);
  };

  /** Saves the settings form state and shows a success toast. */
  const saveSettings = () => {
    persistence.setSettings(settingsForm);
    setIsSettingsOpen(false);
    Swal.fire({
      title: 'Configuración guardada',
      icon: 'success',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      background: '#1e1b4b',
      color: '#fff',
    });
  };

  // ── Render ───────────────────────────────────────────────
  return (
    <>
      <Header openSettings={() => setIsSettingsOpen(true)} />

      {/*
        AnimatePresence mode="wait" ensures that the exiting component fully
        unmounts before the entering component mounts, preventing visual overlap.
      */}
      <AnimatePresence mode="wait">
        {!isFinished ? (
          <UploadArea
            key="upload"
            file={persistence.file}
            fileBlob={persistence.fileBlob}
            setFile={persistence.setFile}
            setFileBlob={persistence.setFileBlob}
            transcription={persistence.transcription}
            formattedText={persistence.formattedText}
            clearPersistence={persistence.clearPersistence}
            setError={transcriptionHook.setError}
            model={persistence.model}
            setModel={persistence.setModel}
            loading={transcriptionHook.loading}
            loadingMessage={transcriptionHook.loadingMessage}
            error={transcriptionHook.error}
            handleUpload={transcriptionHook.handleUpload}
          />
        ) : (
          <ResultView
            key="results"
            file={persistence.file}
            model={persistence.model}
            transcription={persistence.transcription}
            formattedText={persistence.formattedText}
            loading={transcriptionHook.loading}
            loadingMessage={transcriptionHook.loadingMessage}
            pdfTemplateRef={pdfTemplateRef}
            pdfTemplateRawRef={pdfTemplateRawRef}
            copied={copied}
            exporting={exporting}
            onCopy={copyToClipboard}
            onExport={handleExport}
            onExpand={(t, c, m) => setModal({ open: true, title: t, content: c, isMarkdown: m })}
            clearPersistence={persistence.clearPersistence}
          />
        )}
      </AnimatePresence>

      {/* Expand-to-fullscreen modal for transcription / analysis panels */}
      <Modal
        modal={modal}
        setModal={setModal}
        copied={copied as any}
        exporting={exporting}
        onCopy={copyToClipboard}
        onDownload={(_content, isMarkdown) => handleExport(isMarkdown ? 'formatted' : 'raw')}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settingsForm={settingsForm}
        setSettingsForm={setSettingsForm}
        onSave={saveSettings}
      />
    </>
  );
};

export default App;

