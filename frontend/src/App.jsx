import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { AnimatePresence, motion } from 'framer-motion';
import Swal from 'sweetalert2';
import ReactMarkdown from 'react-markdown';
import html2pdf from 'html2pdf.js';
import { 
  Upload, FileAudio, AlertCircle, Zap, Activity, Award, Sparkles, 
  Settings, RotateCcw, Copy, CheckCircle, Maximize2, Download, RefreshCw, X 
} from 'lucide-react';

const modelInfo = {
  base: {
    title: 'Rápido',
    description: 'Ideal para audios claros y cortos. Menor consumo de recursos.',
    icon: <Zap size={14} />
  },
  small: {
    title: 'Equilibrado',
    description: 'Buen balance entre velocidad y precisión. Recomendado para uso general.',
    icon: <Activity size={14} />
  },
  turbo: {
    title: 'Preciso (Turbo)',
    description: 'Máxima precisión. Ideal para audios con ruido o términos técnicos.',
    icon: <Award size={14} />
  }
};

const App = () => {
  // --- STATE MANAGEMENT ---
  const [file, setFile] = useState(() => {
    const saved = localStorage.getItem('transcription_file');
    return saved ? JSON.parse(saved) : null;
  });
  const [fileBlob, setFileBlob] = useState(null);
  const [transcription, setTranscription] = useState(() => localStorage.getItem('transcription_text') || '');
  const [formattedText, setFormattedText] = useState(() => localStorage.getItem('transcription_formatted') || '');
  const [model, setModel] = useState(() => localStorage.getItem('transcription_model') || 'small');
  
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('transcription_settings');
    return saved ? JSON.parse(saved) : { provider: 'gemini', customKeys: { gemini: '', openai: '', claude: '' } };
  });
  
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(null);
  const [hoveredModel, setHoveredModel] = useState(null);
  const [modal, setModal] = useState({ open: false, title: '', content: '', isMarkdown: false });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsForm, setSettingsForm] = useState(settings);
  const [isDemoMode, setIsDemoMode] = useState(false); // Botón de Mocks restaurado

  const pdfTemplateRef = useRef(null);
  const pdfTemplateRawRef = useRef(null);

  // --- UTILS ---
  const formatRawTranscription = (text) => {
    if (!text) return "";
    // Divide en fragmentos/oraciones (usando signos de puntuación como delimitadores aproximados)
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    let formattedText = "";
    
    // Cada 3-4 oraciones agrega un párrafo (doble salto de línea)
    for (let i = 0; i < sentences.length; i++) {
      formattedText += sentences[i].trim() + " ";
      if ((i + 1) % 3 === 0) {
        formattedText += "\n\n";
      }
    }
    return formattedText.trim();
  };

  // --- PERSISTENCE ---
  useEffect(() => {
    if (file) localStorage.setItem('transcription_file', JSON.stringify(file));
    else localStorage.removeItem('transcription_file');
  }, [file]);
  
  useEffect(() => {
    if (transcription) localStorage.setItem('transcription_text', transcription);
    else localStorage.removeItem('transcription_text');
  }, [transcription]);
  
  useEffect(() => {
    if (formattedText) localStorage.setItem('transcription_formatted', formattedText);
    else localStorage.removeItem('transcription_formatted');
  }, [formattedText]);
  
  useEffect(() => localStorage.setItem('transcription_model', model), [model]);
  useEffect(() => localStorage.setItem('transcription_settings', JSON.stringify(settings)), [settings]);

  const clearPersistence = () => {
    setFile(null);
    setTranscription('');
    setFormattedText('');
    localStorage.removeItem('transcription_file');
    localStorage.removeItem('transcription_text');
    localStorage.removeItem('transcription_formatted');
  };

  const getActiveKey = () => settings.customKeys[settings.provider];

  // --- ACTIONS & API ---
  const handleUpload = async (fileToUpload) => {
    if (!fileToUpload) return;
    
    setLoading(true);
    setError('');
    setTranscription('');
    setFormattedText('');
    setLoadingMessage('Subiendo archivo...');

    if (isDemoMode) {
      setLoadingMessage('Simulando procesamiento (Mocks)...');
      setTimeout(() => {
        setTranscription(formatRawTranscription("El hardware de las computadoras cuánticas funciona almacenando estados en Qubits en lugar de bits tradicionales, lo que permite la superposición, donde pueden ser 1 y 0 simultáneamente. Esto acelera increíblemente las resoluciones lógicas de problemas enormemente complejos que las computadoras tradicionales tardarían miles de años en procesar."));
        setFormattedText("# Resumen Cuántico\n\n- Las computadoras cuánticas usan **Qubits** en lugar de bits clásicos.\n- Aprovechan la **superposición** para procesar múltiples estados a la vez.\n- Tienen potencial para resolver en horas los problemas que tardarían miles de años tradicionalmente.\n\n> Este es un análisis autogenerado en **Modo Demo** sin coste de tokens.");
        setLoading(false);
      }, 2500);
      return;
    }

    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('model', model);
    formData.append('provider', settings.provider);
    
    const activeKey = getActiveKey();
    if (activeKey) formData.append('api_key', activeKey);

    try {
      setLoadingMessage('Escuchando audio...');
      const response = await fetch('http://localhost:8000/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        const detail = errData.detail;
        const errorMessage = typeof detail === 'string' 
          ? detail 
          : (Array.isArray(detail) ? detail.map(d => d.msg).join(', ') : JSON.stringify(detail));
        throw new Error(errorMessage || 'Error al procesar el archivo');
      }

      const data = await response.json();
      
      setLoadingMessage('Generando reporte inteligente...');
      setTranscription(formatRawTranscription(data.text));
      setFormattedText(data.formatted_text || '');
      
    } catch (err) {
      setError(err.message || 'Error de conexión con el servidor. Verifica que el backend esté corriendo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      if (transcription || formattedText) {
         Swal.fire({
          title: '¿Quieres cambiar de archivo?',
          text: "Se perderán los resultados actuales. Asegúrate de haber guardado lo que necesites.",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#6366f1',
          cancelButtonColor: '#4b5563',
          confirmButtonText: 'Sí, cambiar',
          cancelButtonText: 'Cancelar',
          background: '#1e1b4b',
          color: '#fff'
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
    }
  }, [transcription, formattedText]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'audio/*': ['.mp3', '.wav', '.ogg', '.m4a', '.aac'], 'video/*': ['.mp4', '.mov', '.avi', '.mkv'] }, 
    multiple: false
  });

  const copyToClipboard = (text, isFormatted, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const exportToPDF = (type = 'formatted') => {
    setExporting(true);
    const element = type === 'raw' ? pdfTemplateRawRef.current : pdfTemplateRef.current;
    if (!element) return;
    
    element.style.position = 'static';
    element.style.left = '0';
    
    const opt = {
      margin: [15, 15, 15, 15],
      filename: type === 'raw' ? 'Transcribir_ia_Texto_Original.pdf' : 'Transcribir_ia_Analisis.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
       element.style.position = 'absolute';
       element.style.left = '-9999px';
       setExporting(false);
       Swal.fire({
          title: 'PDF Descargado',
          text: 'Tu documento ha sido exportado exitosamente.',
          icon: 'success',
          confirmButtonColor: '#6366f1',
          background: '#1e1b4b',
          color: '#fff'
       });
    }).catch(err => {
       console.error("PDF Export error", err);
       element.style.position = 'absolute';
       element.style.left = '-9999px';
       setExporting(false);
    });
  };

  const downloadContent = (content, isMarkdown) => {
    exportToPDF(isMarkdown ? 'formatted' : 'raw');
  };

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

  const saveSettingsParams = () => {
    setSettings(settingsForm);
    setIsSettingsOpen(false);
    Swal.fire({
      title: 'Configuración guardada',
      icon: 'success',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      background: '#1e1b4b',
      color: '#fff'
    });
  };

  const isFinished = !!(transcription || formattedText);

  return (
    <>
      <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ position: 'relative' }}>
        <div className="hero-glow"></div>
        <div className="header-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            onClick={() => setIsDemoMode(!isDemoMode)} 
            className="settings-icon-btn" 
            title="Modo Mocks Estacionario"
            style={{ 
              background: isDemoMode ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              color: isDemoMode ? '#a5b4fc' : 'var(--text-muted)',
              fontSize: '0.9rem',
              fontWeight: 600,
              padding: '0.4rem 1rem',
              borderRadius: '100px',
              border: isDemoMode ? '1px solid rgba(99,102,241,0.5)' : '1px solid transparent'
            }}
          >
            Modo Demo: {isDemoMode ? 'ON' : 'OFF'}
          </button>
          <button onClick={() => setIsSettingsOpen(true)} className="settings-icon-btn" title="Preferencias de IA">
            <Settings size={22} />
          </button>
        </div>
        <motion.div 
           className="logo"
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
            <Sparkles size={48} className="icon-sparkle" />
          </motion.div>
          <h1>Transcribir<span>.ia</span></h1>
        </motion.div>
        <p className="subtitle">Transforma Audio y Video a Texto con Inteligencia Artificial</p>
      </motion.header>

      <div className={`glass card ${isFinished ? 'minimized' : ''}`}>
        <AnimatePresence mode="wait">
          {!isFinished && (
            <motion.div key="upload" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0, scale: 0.95}} transition={{duration: 0.3}}>
              <div className="model-selector" style={{ position: 'relative' }}>
                <AnimatePresence>
                  {hoveredModel && (
                    <motion.div 
                      className="tooltip" 
                      initial={{ opacity: 0, y: 10, x: "-50%" }} 
                      animate={{ opacity: 1, y: 0, x: "-50%" }} 
                      exit={{ opacity: 0, y: 10, x: "-50%" }}
                    >
                      {modelInfo[hoveredModel].description}
                    </motion.div>
                  )}
                </AnimatePresence>
                {Object.keys(modelInfo).map((key) => {
                  const info = modelInfo[key];
                  return (
                    <button key={key} className={`model-pill ${model === key ? 'active' : ''}`} onClick={() => setModel(key)} disabled={loading} onMouseEnter={() => setHoveredModel(key)} onMouseLeave={() => setHoveredModel(null)}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>{info.icon} {info.title}</span>
                    </button>
                  )
                })}
              </div>

              <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                <input {...getInputProps()} />
                {file ? (
                  <div className="file-info">
                    <FileAudio size={64} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
                    <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{file.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Archivo listo para analizar</p>
                  </div>
                ) : (
                  <div className="file-info" style={{ pointerEvents: 'none' }}>
                    <Upload size={54} style={{ color: 'var(--text-muted)' }} />
                    <p style={{ fontSize: '1.3rem', fontWeight: 500, marginTop: '1rem' }}>Arrastra tu archivo aquí</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>O haz clic para explorar. Máximo 25MB.</p>
                  </div>
                )}
              </div>

              {file && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}
                >
                  <button className="btn" onClick={(e) => { e.stopPropagation(); handleUpload(fileBlob || file); }} disabled={loading}>
                      {loading ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="loader"></span>{loadingMessage}</span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Sparkles size={20} /> Comenzar Análisis</span>
                      )}
                  </button>
                </motion.div>
              )}

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{color: '#ef4444', textAlign: 'center', marginTop: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px'}}>
                  <AlertCircle size={20} /> {error}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isFinished && (
          <motion.div key="results" initial={{opacity:0, y: 20}} animate={{opacity:1, y: 0}} exit={{opacity:0, y: -20}} className="result-area">
            <div className="info-bar">
               <div className="info-content">
                  <div className="info-item">
                     <span className="info-chip">Archivo</span>
                     <FileAudio size={16} style={{ color: 'var(--text-muted)' }} /> 
                     <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file?.name}>{file?.name}</span>
                  </div>
                  <div className="info-item">
                     <span className="info-chip">Precisión IA</span>
                     <Zap size={16} style={{ color: 'var(--text-muted)' }} /> 
                     <span style={{ textTransform: 'capitalize' }}>{model === 'turbo' ? 'Preciso' : model === 'small' ? 'Equilibrado' : 'Rápido'}</span>
                  </div>
               </div>
            </div>

            <div className="result-grid">
              <div className="result-column">
                <div className="column-header">
                  <div className="column-title"><FileAudio size={20} style={{ color: '#60a5fa' }} /> Transcripción Cruda</div>
                  <div className="column-actions">
                    <button className="action-btn" onClick={() => copyToClipboard(transcription, false, 'raw')} title="Copiar texto">
                      {copied === 'raw' ? <CheckCircle size={16} color="#4ade80" /> : <Copy size={16} />}
                    </button>
                    <button className="action-btn" onClick={() => exportToPDF('raw')} title="Descargar PDF" disabled={exporting}>
                      {exporting ? <RefreshCw size={16} className="spin-icon" /> : <Download size={16} />}
                    </button>
                    <button className="action-btn" onClick={() => setModal({ open: true, title: 'Transcripción Cruda', content: transcription, isMarkdown: false })} title="Expandir">
                      <Maximize2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="transcription-box custom-scrollbar" style={{ whiteSpace: 'pre-wrap' }}>
                   {transcription || "Procesando transcripción con Whisper..."}
                   
                   {/* Template Oculto para exportación del PDF crudo */}
                   <div id="pdf-template-raw" ref={pdfTemplateRawRef} style={{ position: 'absolute', left: '-9999px', top: 0, width: '700px', padding: '40px', background: 'white', color: '#1a1a1a', fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
                     <div className="pdf-header" style={{ borderBottom: '2px solid #6366f1', paddingBottom: '15px', marginBottom: '25px' }}>
                       <h1 style={{ fontSize: '24px', margin: 0, color: '#6366f1' }}>Transcripción Original (Transcribir.ia)</h1>
                       <p style={{ fontSize: '12px', color: '#64748b', marginTop: '5px' }}>Texto extraído de archivo de audio/video. Análisis no aplicado.</p>
                     </div>
                     <div className="pdf-body" style={{ fontSize: '12px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{transcription || ""}</div>
                     <div className="pdf-footer" style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', fontSize: '9px', textAlign: 'center', color: '#94a3b8' }}><p>Este documento fue generado por Transcribir.ia utilizando procesado de Inteligencia Artificial.</p></div>
                   </div>
                </div>
              </div>

              <div className="result-column">
                <div className="column-header">
                  <div className="column-title"><Sparkles size={20} style={{ color: '#c084fc' }} /> Análisis Inteligente</div>
                  <div className="column-actions">
                    <button className="action-btn" onClick={() => copyToClipboard(formattedText, true, 'formatted')} title="Copiar análisis">
                      {copied === 'formatted' ? <CheckCircle size={16} color="#4ade80" /> : <Copy size={16} />}
                    </button>
                    <button className="action-btn" onClick={() => exportToPDF('formatted')} title="Descargar PDF" disabled={exporting}>
                      {exporting ? <RefreshCw size={16} className="spin-icon" /> : <Download size={16} />}
                    </button>
                    <button className="action-btn" onClick={() => setModal({ open: true, title: 'Análisis Inteligente', content: formattedText, isMarkdown: true })} title="Expandir">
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
                  <div id="pdf-template" ref={pdfTemplateRef}>
                    <div className="pdf-header">
                      <h1>Reporte Inteligente (Transcribir.ia)</h1>
                      <p>Generado automáticamente a partir de procesamiento de IA</p>
                    </div>
                    <div className="pdf-body"><ReactMarkdown>{formattedText || ""}</ReactMarkdown></div>
                    <div className="pdf-footer"><p>Este documento fue generado por Transcribir.ia utilizando procesado de Inteligencia Artificial.</p></div>
                  </div>
                </div>
              </div>
            </div>
            {!loading && (
              <div className="results-footer"><button className="reset-btn" onClick={handleReset}><RotateCcw size={20} /> Nuevo Análisis</button></div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modal.open && (
          <motion.div key="expansion-modal" className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal({ ...modal, open: false })}>
            <motion.div className="modal-container" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{modal.title}</h2>
                <button className="btn-close" onClick={() => setModal({ ...modal, open: false })}><X size={20} /></button>
              </div>
              <div className="modal-body custom-scrollbar">
                {modal.isMarkdown ? (
                  <div className="markdown-content">
                    <ReactMarkdown>{modal.content || ''}</ReactMarkdown>
                  </div>
                ) : (
                  <div style={{ whiteSpace: 'pre-wrap' }}>{modal.content || ''}</div>
                )}
              </div>
              <div className="modal-actions" style={{ padding: '1rem 2rem', gap: '0.75rem' }}>
                <button className="action-btn" style={{ width: '40px', height: '40px' }} onClick={() => copyToClipboard(modal.content, modal.isMarkdown, 'modal')} title="Copiar texto">
                  {copied === 'modal' ? <CheckCircle size={20} color="#4ade80" /> : <Copy size={20} />}
                </button>
                <button className="action-btn" style={{ width: '40px', height: '40px' }} onClick={() => downloadContent(modal.content, modal.isMarkdown)} title="Descargar" disabled={exporting}>
                  {exporting ? <RefreshCw size={20} className="spin-icon" /> : <Download size={20} />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div key="settings-modal" className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSettingsOpen(false)}>
            <motion.div className="modal-container settings-modal" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2 className="settings-header"><Settings size={24} /> Preferencias de IA</h2><button className="btn-close" onClick={() => setIsSettingsOpen(false)}><X size={20} /></button></div>
              <div className="modal-body">
                <div className="settings-form">
                  <div className="settings-group">
                    <label className="settings-label">Proveedor de Inteligencia Artificial</label>
                    <select className="settings-select" value={settingsForm.provider} onChange={(e) => setSettingsForm({ ...settingsForm, provider: e.target.value })}>
                      <option value="gemini">Google Gemini (Predeterminado)</option>
                      <option value="openai">OpenAI (ChatGPT)</option>
                      <option value="claude">Anthropic (Claude)</option>
                    </select>
                    <span className="settings-note">El modelo base de la aplicación usa Gemini. Cambia esto solo si tienes tus propias API Keys para otros modelos.</span>
                  </div>
                  <div className="settings-group">
                    <label className="settings-label">API Key Personal (Opcional)</label>
                    <input type="password" className="settings-input" placeholder={`Tu API Key de ${settingsForm.provider === 'gemini' ? 'Google AI Studio' : settingsForm.provider === 'openai' ? 'OpenAI' : 'Anthropic'}...`} value={settingsForm.customKeys[settingsForm.provider]} onChange={(e) => setSettingsForm({ ...settingsForm, customKeys: { ...settingsForm.customKeys, [settingsForm.provider]: e.target.value } })} />
                    <span className="settings-note warning">Si dejas esto en blanco, se utilizará la clave gratuita de defecto de Transcribir.ia. Úsalo si excedes los límites de uso.</span>
                  </div>
                </div>
              </div>
              <div className="modal-actions" style={{ justifyContent: 'center' }}>
                <button className="btn settings-btn-save success" onClick={saveSettingsParams}><CheckCircle size={20} /> Guardar Cambios</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
export default App;
