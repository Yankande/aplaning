import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardHoverEffectProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

const CardHoverEffect: React.FC<CardHoverEffectProps> = ({
  children,
  className = '',
  containerClassName = ''
}) => {
  return (
    <div className={cn("group relative", containerClassName)}>
      <motion.div 
        className={cn(
          "relative z-10 rounded-xl overflow-hidden bg-white dark:bg-gray-900 transition-all duration-300",
          "transform-gpu shadow-lg hover:shadow-xl",
          className
        )}
        whileHover={{ 
          scale: 1.02,
          y: -5
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20
        }}
      >
        {children}
      </motion.div>
      
      {/* Card glow effect */}
      <motion.div
        className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 blur-lg"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 0.3 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Card shine effect */}
      <motion.div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-100 to-transparent opacity-0"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 0.3 }}
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)"
        }}
      />
    </div>
  );
};

export default CardHoverEffect;
