import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ParallaxTextProps {
  baseText: string;
  className?: string;
  repeatCount?: number;
  direction?: 'left' | 'right';
  speed?: number;
  color?: string;
}

const ParallaxText: React.FC<ParallaxTextProps> = ({
  baseText,
  className = '',
  repeatCount = 5,
  direction = 'left',
  speed = 30,
  color = 'rgba(255, 255, 255, 0.07)'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  
  // Calculate the parallax effect
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    direction === 'left' ? [0, -speed * 10] : [-speed * 10, 0]
  );
  
  // Repeat the text string
  const repeatedText = Array(repeatCount).fill(baseText).join(' • ');
  
  useEffect(() => {
    // Ensure the text container has the proper width for animation
    if (textRef.current) {
      const width = textRef.current.offsetWidth;
      if (containerRef.current) {
        containerRef.current.style.minWidth = `${width}px`;
      }
    }
  }, [baseText, repeatCount]);
  
  return (
    <div 
      ref={containerRef} 
      className={`overflow-hidden whitespace-nowrap ${className}`}
      style={{ 
        maxWidth: '100vw', 
        position: 'relative',
        willChange: 'transform'
      }}
    >
      <motion.div 
        ref={textRef}
        style={{ 
          x,
          color,
          fontSize: 'inherit',
          fontWeight: 'inherit',
          display: 'inline-block'
        }}
        className="py-4"
      >
        {repeatedText}
      </motion.div>
    </div>
  );
};

export default ParallaxText;
