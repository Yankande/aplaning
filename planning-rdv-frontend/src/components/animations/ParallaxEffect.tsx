import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ParallaxProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

export const ParallaxEffect: React.FC<ParallaxProps> = ({ children, offset = 50, className = '' }) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, -offset]);
  
  return (
    <motion.div 
      className={className} 
      style={{ y, position: 'relative' }}
    >
      {children}
    </motion.div>
  );
};

export default ParallaxEffect;
