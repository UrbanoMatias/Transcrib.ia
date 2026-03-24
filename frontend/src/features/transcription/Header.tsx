import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Settings } from 'lucide-react';

interface HeaderProps {
  /** Called when the user clicks the settings gear icon. */
  openSettings: () => void;
}

/**
 * Application header containing the brand logo, animated icon, subtitle,
 * and a settings button anchored to the top-right corner.
 */
export const Header: React.FC<HeaderProps> = ({ openSettings }) => {
  return (
    <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ position: 'relative' }}>
      <div className="hero-glow"></div>
      <div className="header-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button onClick={openSettings} className="settings-icon-btn" title="Preferencias de IA">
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
        <h1>Transcrib<span>.ia</span></h1>
      </motion.div>
      <p className="subtitle">Transforma Audio y Video a Texto con Inteligencia Artificial</p>
    </motion.header>
  );
};

