import React, { RefObject } from 'react';
import { motion } from 'framer-motion';
import { FileAudio, Zap, Sparkles, CheckCircle, Copy, Download, RefreshCw, Maximize2, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import Swal from 'sweetalert2';
import { FileMetadata, ModelType } from '../../types';

interface ResultViewProps {
  file: FileMetadata | null;
  model: ModelType;
  transcription: string;
  formattedText: string;
  loading: boolean;
  loadingMessage: string;
  pdfTemplateRef: RefObject<HTMLDivElement>;
  pdfTemplateRawRef: RefObject<HTMLDivElement>;
  copied: string | null;
  exporting: boolean;
  onCopy: (text: string, isMarkdown: boolean, type: string) => void;
  onExport: (type: 'raw' | 'formatted') => void;
  onExpand: (title: string, content: string, isMarkdown: boolean) => void;
  clearPersistence: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  file, model, transcription, formattedText, loading,
  pdfTemplateRef, pdfTemplateRawRef, copied, exporting, onCopy, onExport, onExpand, clearPersistence
}) => {
  const handleReset = () => {
    Swal.fire({
      title: '¿Comenzar nuevo análisis?',
      text: "Se borrará la transcripción y el análisis actual. ¡No olvides descargar el PDF antes!",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#4b5563',
      confirmButtonText: 'Sí, borrar y reiniciar',
      cancelButtonText: 'Volver atrás',
      background: '#1e1b4b',
      color: '#fff'
    }).then((result) => {
      if (result.isConfirmed) {
         clearPersistence();
      }
    });
  };

  const getModelLabel = () => {
    switch(model) {
      case 'turbo': return 'Preciso';
      case 'small': return 'Equilibrado';
      default: return 'Rápido';
    }
  };

  return (
    <motion.div
      key="results"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="result-area"
    >
      <div className="info-bar">
        <div className="info-content">
          <div className="metadata-badge">
            <div className="metadata-icon"><FileAudio size={16} /></div>
            <div className="metadata-text">
              <span className="metadata-label">Archivo</span>
              <span className="metadata-value" title={file?.name}>{file?.name}</span>
            </div>
          </div>
          <div className="metadata-badge">
            <div className="metadata-icon"><Zap size={16} /></div>
            <div className="metadata-text">
              <span className="metadata-label">Precisión IA</span>
              <span className="metadata-value">{getModelLabel()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="result-grid">
        <div className="result-column">
          <div className="column-header">
            <div className="column-title"><FileAudio size={20} style={{ color: '#60a5fa' }} /> Transcripción Cruda</div>
            <div className="column-actions">
              <button className="action-btn" onClick={() => onCopy(transcription, false, 'raw')} title="Copiar texto">
                {copied === 'raw' ? <CheckCircle size={16} color="#4ade80" /> : <Copy size={16} />}
              </button>
              <button className="action-btn" onClick={() => onExport('raw')} title="Descargar PDF" disabled={exporting}>
                {exporting ? <RefreshCw size={16} className="spin-icon" /> : <Download size={16} />}
              </button>
              <button className="action-btn" onClick={() => onExpand('Transcripción Cruda', transcription, false)} title="Expandir">
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
          <div className="transcription-box custom-scrollbar" style={{ whiteSpace: 'pre-wrap' }}>
            {transcription || "Procesando transcripción con Whisper..."}
            {/* Template Oculto para exportación del PDF crudo */}
            <div id="pdf-template-raw" ref={pdfTemplateRawRef} style={{ position: 'absolute', left: '-9999px', top: 0, width: '700px', padding: '40px', background: 'white', color: '#1a1a1a', fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
              <div className="pdf-header" style={{ borderBottom: '2px solid #6366f1', paddingBottom: '15px', marginBottom: '25px' }}>
                <h1 style={{ fontSize: '24px', margin: 0, color: '#6366f1' }}>Transcripción Original (Transcrib.ia)</h1>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '5px' }}>Texto extraído de archivo de audio/video. Análisis no aplicado.</p>
              </div>
              <div className="pdf-body" style={{ fontSize: '12px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{transcription || ""}</div>
              <div className="pdf-footer" style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', fontSize: '9px', textAlign: 'center', color: '#94a3b8' }}><p>Este documento fue generado por Transcrib.ia utilizando procesado de Inteligencia Artificial.</p></div>
            </div>
          </div>
        </div>

        <div className="result-column">
          <div className="column-header">
            <div className="column-title"><Sparkles size={20} style={{ color: '#c084fc' }} /> Análisis Inteligente</div>
            <div className="column-actions">
              <button className="action-btn" onClick={() => onCopy(formattedText, true, 'formatted')} title="Copiar análisis">
                {copied === 'formatted' ? <CheckCircle size={16} color="#4ade80" /> : <Copy size={16} />}
              </button>
              <button className="action-btn" onClick={() => onExport('formatted')} title="Descargar PDF" disabled={exporting}>
                {exporting ? <RefreshCw size={16} className="spin-icon" /> : <Download size={16} />}
              </button>
              <button className="action-btn" onClick={() => onExpand('Análisis Inteligente', formattedText, true)} title="Expandir">
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
          <div className="transcription-box intelligence-box markdown-content custom-scrollbar">
            {formattedText ? (
              <ReactMarkdown>{formattedText}</ReactMarkdown>
            ) : (
              <div className="status" style={{ opacity: 0.8, marginTop: '2rem' }}>
                <span className="loader"></span><span>Procesando análisis de IA...</span>
              </div>
            )}
            {/* Template Oculto para exportación del PDF */}
            <div id="pdf-template" ref={pdfTemplateRef as any}>
              <div className="pdf-header">
                <h1>Reporte Inteligente (Transcrib.ia)</h1>
                <p>Generado automáticamente a partir de procesamiento de IA</p>
              </div>
              <div className="pdf-body">
                <ReactMarkdown>{formattedText || ""}</ReactMarkdown>
              </div>
              <div className="pdf-footer">
                <p>Este documento fue generado por Transcrib.ia utilizando procesado de Inteligencia Artificial.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="results-footer"
        >
          <button className="reset-btn large" onClick={handleReset}>
            <RotateCcw size={20} className="reset-icon" />
            <span>Realizar Nuevo Análisis</span>
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

