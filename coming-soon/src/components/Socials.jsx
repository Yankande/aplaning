import React from 'react';
import { motion } from 'framer-motion';

const Socials = () => {
  const socialLinks = [
    {
      name: 'Twitter',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
        </svg>
      ),
      href: 'https://twitter.com',
      color: '#1DA1F2'
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
          <rect x="2" y="9" width="4" height="12"></rect>
          <circle cx="4" cy="4" r="2"></circle>
        </svg>
      ),
      href: 'https://linkedin.com',
      color: '#0077B5'
    },
    {
      name: 'Instagram',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
      ),
      href: 'https://instagram.com',
      color: '#E1306C'
    },
    {
      name: 'Facebook',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>
      ),
      href: 'https://facebook.com',
      color: '#1877F2'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.15
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      className="mt-12 relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      {/* Decorative elements */}
      <motion.div 
        className="absolute -top-6 left-1/2 -translate-x-1/2 h-1 w-20 rounded-full bg-gradient-to-r from-primary-light/30 to-accent-purple/30"
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: "5rem", opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />
      <motion.div 
        className="absolute -top-4 left-1/2 -translate-x-1/2 h-1 w-12 rounded-full bg-gradient-to-r from-accent-purple/40 to-primary-color/40"
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: "3rem", opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      />

      <motion.h3
        className="text-center text-base font-medium text-text-medium mb-5 relative"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
      >
        <span className="relative">
          Suivez-nous sur les réseaux sociaux
          <motion.div 
            className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 h-0.5 w-0 bg-gradient-to-r from-primary-color to-accent-purple"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ delay: 0.8, duration: 0.8 }}
          />
        </span>
      </motion.h3>

      <motion.div 
        className="flex justify-center space-x-6 md:space-x-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {socialLinks.map((social, index) => (
          <motion.a
            key={social.name}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            variants={itemVariants}
            whileHover={{ 
              scale: 1.2,
              boxShadow: `0 0 15px ${social.color}80`,
              color: social.color,
              transition: { duration: 0.3 }
            }}
            whileTap={{ scale: 0.95 }}
            className="relative flex items-center justify-center w-12 h-12 rounded-full bg-white shadow-md border border-primary-light/20 overflow-hidden group transition-all"
            style={{ color: 'var(--text-medium)' }}
            aria-label={social.name}
          >
            {/* Hover background effect */}
            <motion.div 
              className="absolute inset-0 opacity-0 group-hover:opacity-10"
              style={{ backgroundColor: social.color }}
              initial={{ scale: 0 }}
              whileHover={{ scale: 1.5 }}
              transition={{ duration: 0.4 }}
            />

            {/* Pulse effect on hover */}
            <motion.div 
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100"
              initial={{ scale: 1 }}
              whileHover={{ 
                scale: [1, 1.2, 1],
                opacity: [0, 0.3, 0],
                transition: { repeat: Infinity, duration: 1.5 }
              }}
              style={{ border: `2px solid ${social.color}` }}
            />

            {/* Icon */}
            <motion.div 
              className="relative z-10"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              {social.icon}
            </motion.div>

            {/* Tooltip */}
            <motion.div 
              className="absolute -bottom-8 opacity-0 group-hover:opacity-100 bg-white px-2 py-0.5 rounded text-xs font-medium shadow-md"
              initial={{ y: 0 }}
              whileHover={{ y: -5 }}
              style={{ color: social.color }}
              transition={{ duration: 0.3 }}
            >
              {social.name}
            </motion.div>
          </motion.a>
        ))}
      </motion.div>

      {/* Additional info text */}
      <motion.p
        className="text-center text-xs text-text-dim mt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 1, duration: 0.8 }}
      >
        Restez informés des dernières nouveautés
      </motion.p>
    </motion.div>
  );
};

export default Socials;
