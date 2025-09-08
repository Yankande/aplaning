import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface HeroCarouselProps {
  images: string[];
  className?: string;
  interval?: number;
  autoplay?: boolean;
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({
  images,
  className = '',
  interval = 5000,
  autoplay = true
}) => {
  const [current, setCurrent] = React.useState(0);
  const [direction, setDirection] = React.useState(0);
  
  // Autoplay functionality
  React.useEffect(() => {
    if (!autoplay) return;
    
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % images.length);
    }, interval);
    
    return () => clearInterval(timer);
  }, [autoplay, images.length, interval]);
  
  // Handle manual navigation
  const handlePrev = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + images.length) % images.length);
  };
  
  const handleNext = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % images.length);
  };
  
  // Animation variants
  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  return (
    <div className={cn("relative overflow-hidden rounded-xl", className)}>
      {/* Image container */}
      <div className="w-full h-full relative">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.5 }
            }}
            className="absolute inset-0"
          >
            <img
              src={images[current]}
              alt={`Slide ${current + 1}`}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Navigation buttons */}
      <div className="absolute inset-0 flex items-center justify-between p-4">
        <motion.button
          onClick={handlePrev}
          className="bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full p-2 text-white"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>
        
        <motion.button
          onClick={handleNext}
          className="bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full p-2 text-white"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>
      
      {/* Progress indicators */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
        {images.map((_, index) => (
          <motion.button
            key={index}
            className={cn(
              "w-2 h-2 rounded-full",
              current === index ? "bg-white" : "bg-white/40"
            )}
            onClick={() => {
              setDirection(index > current ? 1 : -1);
              setCurrent(index);
            }}
            whileHover={{ scale: 1.2 }}
            animate={{
              scale: current === index ? [1, 1.2, 1] : 1
            }}
            transition={{
              duration: current === index ? 1 : 0.2,
              repeat: current === index ? Infinity : 0,
              repeatDelay: 2
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
