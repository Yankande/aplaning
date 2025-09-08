import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const CountdownTimer = ({ targetDate }) => {
  // État pour stocker le temps restant
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const target = new Date(targetDate).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    // Mise à jour immédiate
    updateTimer();
    
    // Mise à jour toutes les secondes
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [targetDate]);

  const timeBlocks = [
    { label: 'Jours', value: timeLeft.days },
    { label: 'Heures', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Secondes', value: timeLeft.seconds }
  ];

  return (
    <div className="my-8">
      <h3 className="text-2xl md:text-3xl mb-8 text-shadow-glow font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-light to-accent-purple">LANCEMENT DANS</h3>
      <div className="flex flex-wrap gap-6 justify-center">
        {timeBlocks.map((block, index) => (
          <motion.div
            key={block.label}
            initial={{ opacity: 0, y: 20, rotateY: 90 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ delay: 0.1 * index, duration: 0.6, type: "spring" }}
            whileHover={{ y: -5, scale: 1.05, transition: { duration: 0.2 } }}
            className="flex flex-col items-center glass-effect p-6 md:p-8 rounded-xl shadow-2xl border border-white/10 w-24 md:w-32"
          >
            <div className="text-4xl md:text-5xl font-black fancy-title">
              {String(block.value).padStart(2, '0')}
            </div>
            <div className="text-sm md:text-base text-white/90 mt-3 font-medium uppercase tracking-wider">{block.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CountdownTimer;
