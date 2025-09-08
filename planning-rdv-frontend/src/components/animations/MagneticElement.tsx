import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface MagneticElementProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

const MagneticElement: React.FC<MagneticElementProps> = ({
  children,
  className = '',
  strength = 20
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const posX = useRef(0);
  const posY = useRef(0);
  
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      mouseX.current = e.clientX - centerX;
      mouseY.current = e.clientY - centerY;
    };
    
    const animateMagnetic = () => {
      if (!element) return;
      
      // Calculate distance from mouse to element center
      const distance = Math.sqrt(mouseX.current * mouseX.current + mouseY.current * mouseY.current);
      const maxDistance = 100; // Maximum distance to apply magnetic effect
      
      // Apply magnetic effect only when mouse is close to the element
      if (distance < maxDistance) {
        // Scale factor based on distance (closer = stronger)
        const scale = (maxDistance - distance) / maxDistance;
        
        // Gradually move toward the target position
        posX.current += (mouseX.current * strength * scale - posX.current) * 0.15;
        posY.current += (mouseY.current * strength * scale - posY.current) * 0.15;
      } else {
        // Return to center position when mouse is far
        posX.current += (0 - posX.current) * 0.15;
        posY.current += (0 - posY.current) * 0.15;
      }
      
      // Apply position
      element.style.transform = `translate(${posX.current / 8}px, ${posY.current / 8}px)`;
      
      // Continue animation
      requestAnimationFrame(animateMagnetic);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    const animationFrame = requestAnimationFrame(animateMagnetic);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrame);
    };
  }, [strength]);
  
  return (
    <motion.div 
      ref={elementRef}
      className={className}
      style={{ position: 'relative', willChange: 'transform' }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
};

export default MagneticElement;
