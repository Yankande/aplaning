import React, { useEffect, useRef } from 'react';

const WhiteParticles = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    
    // Créer des particules blanches
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('div');
      
      // Taille aléatoire entre 2px et 5px
      const size = Math.random() * 3 + 2;
      
      // Style de base des particules
      particle.style.position = 'absolute';
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.backgroundColor = 'rgba(108, 99, 255, 0.3)';
      particle.style.borderRadius = '50%';
      particle.style.pointerEvents = 'none';
      
      // Position initiale aléatoire
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.bottom = '0';
      
      // Opacité aléatoire
      particle.style.opacity = `${Math.random() * 0.3 + 0.1}`;
      
      // Animation
      particle.animate([
        { 
          transform: 'translateY(0) translateX(0)', 
          opacity: 0 
        },
        { 
          transform: 'translateY(-20px) translateX(5px)', 
          opacity: Math.random() * 0.3 + 0.1,
          offset: 0.1 
        },
        { 
          transform: 'translateY(-40px) translateX(10px)', 
          opacity: Math.random() * 0.3 + 0.1,
          offset: 0.2 
        },
        { 
          transform: `translateY(-${window.innerHeight}px) translateX(${Math.random() * 40}px)`, 
          opacity: 0 
        }
      ], {
        duration: Math.random() * 10000 + 15000, // Entre 15 et 25 secondes
        iterations: Infinity,
        delay: Math.random() * 10000 // Délai aléatoire jusqu'à 10 secondes
      });
      
      container.appendChild(particle);
    }
    
    return () => {
      // Nettoyage lors du démontage du composant
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-0"
      style={{ pointerEvents: 'none' }}
    />
  );
};

export default WhiteParticles;
