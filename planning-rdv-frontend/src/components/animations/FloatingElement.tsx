import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface FloatingElementProps {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
  yOffset?: number;
  className?: string;
}

export const FloatingElement: React.FC<FloatingElementProps> = ({ 
  children, 
  duration = 4, 
  delay = 0, 
  yOffset = 15,
  className = '' 
}) => {
  return (
    <motion.div
      className={className}
      animate={{
        y: [`-${yOffset}px`, `${yOffset}px`, `-${yOffset}px`]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay
      }}
    >
      {children}
    </motion.div>
  );
};

export const ScrollReveal: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["0 1", "1.2 1"]
  });
  
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        opacity,
        y,
        position: 'relative' // Add position relative for scroll calculation
      }}
    >
      {children}
    </motion.div>
  );
};

export default FloatingElement;
