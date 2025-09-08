import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface GlitterBackgroundProps {
  className?: string;
  density?: number;
  color?: string;
  size?: number;
}

const GlitterBackground: React.FC<GlitterBackgroundProps> = ({
  className = '',
  density = 30,
  color = '#ffffff',
  size = 1.5
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const particles = Array.from({ length: density }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * size + 0.5,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 10,
    opacity: Math.random() * 0.5 + 0.1
  }));

  useEffect(() => {
    if (!containerRef.current) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const particles = containerRef.current.querySelectorAll('.glitter-particle');
      particles.forEach((particle) => {
        const particleEl = particle as HTMLElement;
        const dx = particleEl.offsetLeft - x;
        const dy = particleEl.offsetTop - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 150) {
          const angle = Math.atan2(dy, dx);
          const force = (150 - distance) / 10;
          const moveX = Math.cos(angle) * force;
          const moveY = Math.sin(angle) * force;
          
          particleEl.style.transform = `translate(${moveX}px, ${moveY}px)`;
        } else {
          particleEl.style.transform = 'translate(0, 0)';
        }
      });
    };

    containerRef.current.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      containerRef.current?.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <motion.div 
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {particles.map(particle => (
        <motion.div
          key={particle.id}
          className="glitter-particle absolute rounded-full pointer-events-auto"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            background: color,
            boxShadow: `0 0 ${particle.size * 2}px ${color}`,
          }}
          animate={{
            opacity: [particle.opacity, particle.opacity * 2, particle.opacity],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </motion.div>
  );
};

export default GlitterBackground;
