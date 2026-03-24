import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings as SettingsIcon, X, CheckCircle } from 'lucide-react';
import { Settings } from '../../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settingsForm: Settings;
  setSettingsForm: React.Dispatch<React.SetStateAction<Settings>>;
  onSave: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settingsForm, setSettingsForm, onSave }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div key="settings-modal" className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="modal-container settings-modal" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="settings-header"><SettingsIcon size={24} /> Preferencias de IA</h2>
              <button className="btn-close" onClick={onClose}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="settings-form">
                <div className="settings-group">
                  <label className="settings-label">Proveedor de Inteligencia Artificial</label>
                  <select 
                    className="settings-select" 
                    value={settingsForm.provider} 
                    onChange={(e) => setSettingsForm({ ...settingsForm, provider: e.target.value as any })}
                  >
                    <option value="gemini">Google Gemini</option>
                    <option value="openai">OpenAI (ChatGPT)</option>
                    <option value="claude">Anthropic (Claude)</option>
                  </select>
                  <span className="settings-note">Selecciona el motor de inteligencia artificial que prefieras para procesar y formatear tus transcripciones.</span>
                </div>
                <div className="settings-group">
                  <label className="settings-label">API Key Personal (Requerida)</label>
                  <input 
                    type="password" 
                    className="settings-input" 
                    placeholder={`Tu API Key de ${settingsForm.provider === 'gemini' ? 'Google AI Studio' : settingsForm.provider === 'openai' ? 'OpenAI' : 'Anthropic'}...`} 
                    value={settingsForm.customKeys[settingsForm.provider]} 
                    onChange={(e) => setSettingsForm({ ...settingsForm, customKeys: { ...settingsForm.customKeys, [settingsForm.provider]: e.target.value } })} 
                  />
                  <span className="settings-note warning">Debes configurar una clave válida del proveedor que hayas seleccionado para habilitar el motor de análisis sintáctico inteligente.</span>
                </div>
              </div>
            </div>
            <div className="modal-actions" style={{ justifyContent: 'center' }}>
              <button className="btn settings-btn-save success" onClick={onSave}>
                <CheckCircle size={20} /> Guardar Cambios
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

