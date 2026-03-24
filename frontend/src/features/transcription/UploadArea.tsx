import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload, FileAudio, AlertCircle, Zap, Activity, Award, Sparkles } from 'lucide-react';
import Swal from 'sweetalert2';
import { FileMetadata, ModelType } from '../../types';

// ── Types ────────────────────────────────────────────────────────────────────

interface UploadAreaProps {
  file: FileMetadata | null;
  fileBlob: File | null;
  setFile: (val: FileMetadata | null) => void;
  setFileBlob: (val: File | null) => void;
  /** Text content of the previous transcription; used to guard against accidental overwrites. */
  transcription: string;
  formattedText: string;
  clearPersistence: () => void;
  setError: (val: string) => void;
  model: ModelType;
  setModel: (val: ModelType) => void;
  loading: boolean;
  /** Rotating status message displayed inside the analyse button while loading. */
  loadingMessage: string;
  error: string;
  handleUpload: (f: File | null) => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

/** Static metadata for each selectable Whisper model tier. */
const MODEL_INFO: Record<ModelType, { title: string; description: string; icon: React.ReactNode }> = {
  base: {
    title: 'Rápido',
    description: 'Ideal para audios claros y cortos. Menor consumo de recursos.',
    icon: <Zap size={14} />,
  },
  small: {
    title: 'Equilibrado',
    description: 'Buen balance entre velocidad y precisión. Recomendado para uso general.',
    icon: <Activity size={14} />,
  },
  turbo: {
    title: 'Preciso (Turbo)',
    description: 'Máxima precisión. Ideal para audios con ruido o términos técnicos.',
    icon: <Award size={14} />,
  },
};

/** Accepted MIME types for the file dropzone. */
const ACCEPTED_TYPES = {
  'audio/*': ['.mp3', '.wav', '.ogg', '.m4a', '.aac'],
  'video/*': ['.mp4', '.mov', '.avi', '.mkv'],
};

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * Upload panel shown when no transcription results are available yet.
 *
 * Renders:
 *  - Whisper model selector with descriptive tooltips
 *  - Drag-and-drop file dropzone
 *  - Analyse button (disabled while loading)
 *  - Inline error display
 */
export const UploadArea: React.FC<UploadAreaProps> = ({
  file, fileBlob, setFile, setFileBlob, transcription, formattedText,
  clearPersistence, setError, model, setModel, loading, loadingMessage, error, handleUpload,
}) => {
  const [hoveredModel, setHoveredModel] = React.useState<ModelType | null>(null);

  /**
   * Handles the file drop event.
   * If results already exist the user is prompted before overwriting them.
   */
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const selectedFile = acceptedFiles[0];
      if (!selectedFile) return;

      if (transcription || formattedText) {
        Swal.fire({
          title: '¿Quieres cambiar de archivo?',
          text: 'Se perderán los resultados actuales. Asegúrate de haber guardado lo que necesites.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#6366f1',
          cancelButtonColor: '#4b5563',
          confirmButtonText: 'Sí, cambiar',
          cancelButtonText: 'Cancelar',
          background: '#1e1b4b',
          color: '#fff',
        }).then((result) => {
          if (result.isConfirmed) {
            setFile({ name: selectedFile.name, size: selectedFile.size, type: selectedFile.type });
            setFileBlob(selectedFile);
            clearPersistence();
          }
        });
        return;
      }

      setFile({ name: selectedFile.name, size: selectedFile.size, type: selectedFile.type });
      setFileBlob(selectedFile);
      setError('');
    },
    [transcription, formattedText, clearPersistence, setFile, setFileBlob, setError],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    multiple: false,
  });

  return (
    <motion.div
      className="glass card"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      {/* Model quality selector */}
      <div className="model-selector" style={{ position: 'relative' }}>
        <AnimatePresence>
          {hoveredModel && (
            <motion.div
              className="tooltip"
              initial={{ opacity: 0, y: 10, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 10, x: '-50%' }}
            >
              {MODEL_INFO[hoveredModel].description}
            </motion.div>
          )}
        </AnimatePresence>

        {(Object.keys(MODEL_INFO) as ModelType[]).map((key) => {
          const info = MODEL_INFO[key];
          return (
            <button
              key={key}
              className={`model-pill ${model === key ? 'active' : ''}`}
              onClick={() => setModel(key)}
              disabled={loading}
              onMouseEnter={() => setHoveredModel(key)}
              onMouseLeave={() => setHoveredModel(null)}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {info.icon} {info.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Drag-and-drop zone */}
      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        {file ? (
          <div className="file-info">
            <FileAudio size={64} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{file.name}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Archivo listo para analizar
            </p>
          </div>
        ) : (
          <div className="file-info" style={{ pointerEvents: 'none' }}>
            <Upload size={54} style={{ color: 'var(--text-muted)' }} />
            <p style={{ fontSize: '1.3rem', fontWeight: 500, marginTop: '1rem' }}>
              Arrastra tu archivo aquí
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
              O haz clic para explorar. Máximo 25MB.
            </p>
          </div>
        )}
      </div>

      {/* Analyse button – only visible once a file has been selected */}
      {file && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}
        >
          <button
            className="btn"
            onClick={(e) => {
              e.stopPropagation();
              handleUpload(fileBlob ?? (file as unknown as File));
            }}
            disabled={loading}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {loading ? (
                <><span className="loader" />{loadingMessage}</>
              ) : (
                <><Sparkles size={20} /> Comenzar Análisis</>
              )}
            </span>
          </button>
        </motion.div>
      )}

      {/* Inline error feedback */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            color: '#ef4444',
            textAlign: 'center',
            marginTop: '1.5rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={20} /> {error}
        </motion.div>
      )}
    </motion.div>
  );
};

