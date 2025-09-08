import React from 'react';
import { motion } from 'framer-motion';

const FloatingObjects = () => {
  // Liste des objets flottants avec leurs positions et délais - signaux de connectivité
  const floatingItems = [
    { 
      id: 1, 
      component: (
        // Signal wifi
        <div className="relative">
          <div className="w-32 h-32 flex items-center justify-center">
            <div className="absolute w-6 h-6 bg-primary-light bg-opacity-60 rounded-full blur-sm"></div>
            <div className="absolute w-12 h-12 bg-primary-light bg-opacity-40 rounded-full blur-sm animate-pulse"></div>
            <div className="absolute w-20 h-20 bg-primary-light bg-opacity-20 rounded-full blur-sm"></div>
            <div className="absolute w-28 h-28 bg-primary-light bg-opacity-10 rounded-full blur-sm"></div>
          </div>
        </div>
      ),
      position: { top: '15%', left: '10%' },
      animation: { y: [-10, 10], scale: [0.9, 1.1] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 5, delay: 0 }
    },
    { 
      id: 2, 
      component: (
        // Message bulle
        <div className="relative">
          <div className="w-40 h-24 bg-accent-purple bg-opacity-20 rounded-2xl blur-sm relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[12px] border-l-transparent border-t-[16px] border-t-accent-purple border-t-opacity-20 transform rotate-45"></div>
            <div className="w-full h-2 bg-white bg-opacity-20 absolute top-5 left-0 animate-pulse"></div>
            <div className="w-3/4 h-2 bg-white bg-opacity-20 absolute top-12 left-0 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          </div>
        </div>
      ),
      position: { top: '70%', right: '15%' },
      animation: { y: [-15, 15], rotate: [-3, 3] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 7, delay: 1 }
    },
    { 
      id: 3, 
      component: (
        // Fibre optique
        <div className="relative">
          <div className="w-60 h-4 bg-gradient-to-r from-accent-blue to-primary bg-opacity-30 rounded-full blur-sm overflow-hidden">
            <div className="w-10 h-full bg-white animate-[pulse_2s_infinite] absolute" style={{ animationDuration: '3s' }}></div>
          </div>
        </div>
      ),
      position: { top: '40%', right: '10%' },
      animation: { x: [-20, 20], rotate: [-1, 1] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 9, delay: 2 }
    },
    { 
      id: 4, 
      component: (
        // Nœud de connexion
        <div className="relative">
          <div className="w-16 h-16 bg-accent-green bg-opacity-30 rounded-full blur-sm flex items-center justify-center">
            <div className="w-6 h-6 bg-white bg-opacity-40 rounded-full animate-ping"></div>
          </div>
          <div className="absolute top-0 left-16 w-40 h-1 bg-gradient-to-r from-accent-green to-transparent transform rotate-12"></div>
          <div className="absolute top-8 left-16 w-24 h-1 bg-gradient-to-r from-accent-green to-transparent transform -rotate-12"></div>
        </div>
      ),
      position: { bottom: '25%', left: '15%' },
      animation: { y: [-5, 5], x: [-3, 3], scale: [0.95, 1.05] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 6, delay: 1.5 }
    },
    { 
      id: 5, 
      component: (
        // Ondes sonores
        <div className="flex space-x-1 items-center">
          <div className="w-1 h-8 bg-accent-orange bg-opacity-50 rounded-full animate-[pulse_0.5s_ease-in-out_infinite]"></div>
          <div className="w-1 h-12 bg-accent-orange bg-opacity-50 rounded-full animate-[pulse_0.7s_ease-in-out_infinite]"></div>
          <div className="w-1 h-16 bg-accent-orange bg-opacity-50 rounded-full animate-[pulse_0.5s_ease-in-out_infinite]"></div>
          <div className="w-1 h-10 bg-accent-orange bg-opacity-50 rounded-full animate-[pulse_0.8s_ease-in-out_infinite]"></div>
          <div className="w-1 h-6 bg-accent-orange bg-opacity-50 rounded-full animate-[pulse_0.6s_ease-in-out_infinite]"></div>
        </div>
      ),
      position: { top: '60%', left: '8%' },
      animation: { y: [-8, 8], rotate: [-5, 5] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 8, delay: 0.5 }
    },
    {
      id: 6,
      component: (
        // Données qui circulent
        <div className="flex space-x-2">
          <div className="w-3 h-3 bg-primary bg-opacity-70 rounded-full animate-[ping_2s_ease-in-out_infinite]"></div>
          <div className="w-2 h-2 bg-accent-blue bg-opacity-70 rounded-full animate-[ping_3s_ease-in-out_infinite]"></div>
          <div className="w-4 h-4 bg-accent-purple bg-opacity-70 rounded-full animate-[ping_2.5s_ease-in-out_infinite]"></div>
        </div>
      ),
      position: { top: '25%', left: '75%' },
      animation: { y: [-15, 15], x: [10, -10] },
      transition: { repeat: Infinity, repeatType: 'reverse', duration: 10, delay: 3 }
    }
  ];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {floatingItems.map((item) => (
        <motion.div
          key={item.id}
          className="absolute"
          style={item.position}
          animate={item.animation}
          transition={item.transition}
        >
          {item.component}
        </motion.div>
      ))}
    </div>
  );
};

export default FloatingObjects;
