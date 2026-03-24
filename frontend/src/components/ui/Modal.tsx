import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, CheckCircle, Download, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ModalState } from '../../types';

interface ModalProps {
  modal: ModalState;
  setModal: (val: ModalState) => void;
  copied: 'modal' | null;
  exporting: boolean;
  onCopy: (text: string, isMarkdown: boolean, type: string) => void;
  onDownload: (content: string, isMarkdown: boolean) => void;
}

export const Modal: React.FC<ModalProps> = ({ modal, setModal, copied, exporting, onCopy, onDownload }) => {
  return (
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
              <button className="action-btn" style={{ width: '40px', height: '40px' }} onClick={() => onCopy(modal.content, modal.isMarkdown, 'modal')} title="Copiar texto">
                {copied === 'modal' ? <CheckCircle size={20} color="#4ade80" /> : <Copy size={20} />}
              </button>
              <button className="action-btn" style={{ width: '40px', height: '40px' }} onClick={() => onDownload(modal.content, modal.isMarkdown)} title="Descargar" disabled={exporting}>
                {exporting ? <RefreshCw size={20} className="spin-icon" /> : <Download size={20} />}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

