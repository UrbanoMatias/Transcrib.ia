import { useState, useRef } from 'react';
import Swal from 'sweetalert2';
import { Settings, ModelType } from '../types';
import { formatRawTranscription } from '../utils/textFormatters';

/** Props injected from the parent that this hook depends on. */
interface TranscriptionDependencies {
  model: ModelType;
  settings: Settings;
  setTranscription: (text: string) => void;
  setFormattedText: (text: string) => void;
}

/** Cycling status messages shown to the user during a long-running backend call. */
const LOADING_MESSAGES = [
  'Escuchando audio...',
  'Transcribiendo contenido...',
  'Analizando contexto inteligente...',
  'Generando reporte detallado...',
] as const;

/** Interval between loading message rotations (ms). */
const MESSAGE_INTERVAL_MS = 4500;

/**
 * Handles file upload, backend communication, and derived loading state
 * for the transcription workflow.
 */
export const useTranscription = ({
  model,
  settings,
  setTranscription,
  setFormattedText,
}: TranscriptionDependencies) => {
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');

  /** Ref holding the active message rotation interval, if any. */
  const loadingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /** Returns the API key configured for the currently selected provider. */
  const getActiveKey = () => settings.customKeys[settings.provider];

  /** Stops the message rotation interval and clears the ref. */
  const clearTimer = () => {
    if (loadingTimerRef.current) {
      clearInterval(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
  };

  /**
   * Uploads the given file to the backend transcription endpoint.
   * Rotates status messages during the request to keep the user informed.
   */
  const handleUpload = async (fileToUpload: File | null) => {
    if (!fileToUpload) return;

    const activeKey = getActiveKey();

    // Frontend Pre-validation: Require keys for all providers from the Settings panel
    // to prevent the loader from starting if the user forgot to configure it.
    if (!activeKey) {
      Swal.fire({
        title: 'Falta API Key',
        text: 'Por favor, ingresa una API Key válida en el panel de Preferencias (⚙️) para poder utilizar la inteligencia artificial en el análisis.',
        icon: 'warning',
        confirmButtonColor: '#6366f1',
        background: '#1e1b4b',
        color: '#fff',
      });
      return;
    }

    // Reset previous state
    setLoading(true);
    setError('');
    setTranscription('');
    setFormattedText('');
    setLoadingMessage(LOADING_MESSAGES[0]);

    // Rotate messages while the backend processes the file
    let msgIndex = 1;
    clearTimer();
    loadingTimerRef.current = setInterval(() => {
      if (msgIndex < LOADING_MESSAGES.length) {
        setLoadingMessage(LOADING_MESSAGES[msgIndex]);
        msgIndex++;
      }
    }, MESSAGE_INTERVAL_MS);

    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('model', model);
    formData.append('provider', settings.provider);
    formData.append('api_key', activeKey);

    try {
      const response = await fetch('http://localhost:8000/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        const { detail } = errData;
        const errorMessage =
          typeof detail === 'string'
            ? detail
            : Array.isArray(detail)
            ? detail.map((d: { msg: string }) => d.msg).join(', ')
            : JSON.stringify(detail);
        throw new Error(errorMessage || 'Error al procesar el archivo');
      }

      const data = await response.json();

      clearTimer();
      setLoadingMessage('Aplicando formato final...');
      setTranscription(formatRawTranscription(data.text));
      setFormattedText(data.formatted_text || '');
    } catch (err: unknown) {
      clearTimer();
      const message =
        err instanceof Error
          ? err.message
          : 'Error de conexión con el servidor. Verifica que el backend esté corriendo.';
      setError(message);
      
      // Muestra un alert visual si el backend indica un problema evitable (ej. claves faltantes)
      Swal.fire({
        title: 'No se pudo iniciar el análisis',
        text: message,
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: '#1e1b4b',
        color: '#fff',
      });
      
      console.error('[useTranscription] Upload error:', err);
    } finally {
      clearTimer();
      setLoading(false);
    }
  };

  return { loading, loadingMessage, error, setError, handleUpload };
};

