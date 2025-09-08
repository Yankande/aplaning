import React from 'react';
import { motion } from 'framer-motion';

interface GlowingButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GlowingButton: React.FC<GlowingButtonProps> = ({ children, className = '', onClick }) => {
  return (
    <motion.button
      className={`relative overflow-hidden ${className}`}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-70"
        animate={{
          background: [
            'linear-gradient(90deg, rgba(56,189,248,0.7) 0%, rgba(168,85,247,0.7) 100%)',
            'linear-gradient(90deg, rgba(168,85,247,0.7) 0%, rgba(56,189,248,0.7) 100%)',
            'linear-gradient(90deg, rgba(56,189,248,0.7) 0%, rgba(168,85,247,0.7) 100%)',
          ]
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute -inset-1 blur-md bg-gradient-to-r from-blue-400 to-purple-500 opacity-30"
        animate={{
          background: [
            'linear-gradient(90deg, rgba(56,189,248,0.3) 0%, rgba(168,85,247,0.3) 100%)',
            'linear-gradient(90deg, rgba(168,85,247,0.3) 0%, rgba(56,189,248,0.3) 100%)',
            'linear-gradient(90deg, rgba(56,189,248,0.3) 0%, rgba(168,85,247,0.3) 100%)',
          ]
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
      />
      <motion.div className="relative z-10">
        {children}
      </motion.div>
    </motion.button>
  );
};

export default GlowingButton;
