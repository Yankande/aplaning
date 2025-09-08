import React, { useRef, useState } from 'react';

interface HoverGlowProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export const HoverGlow: React.FC<HoverGlowProps> = ({ 
  children, 
  className = '', 
  intensity = 0.15
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate position relative to container
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setMousePosition({ x, y });
  };
  
  const handleMouseEnter = () => {
    setIsHovering(true);
  };
  
  const handleMouseLeave = () => {
    setIsHovering(false);
  };
  
  const background = isHovering
    ? `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, ${intensity}), transparent 70%)`
    : 'transparent';
  
  return (
    <div 
      ref={containerRef}
      className={`hover-glow relative ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{ 
          background,
          opacity: isHovering ? 1 : 0,
          zIndex: 0
        }}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
