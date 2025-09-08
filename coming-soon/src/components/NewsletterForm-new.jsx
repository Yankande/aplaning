import React from 'react';
import { motion } from 'framer-motion';

const NewsletterForm = ({ 
  email, 
  handleEmailChange, 
  handleSubmit, 
  isSubmitting,
  submitStatus 
}) => {
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent-purple rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
        <input
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="Votre adresse e-mail"
          className="relative w-full px-5 py-4 rounded-lg bg-background-dark border border-white/10 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-light focus:ring-opacity-50 text-white placeholder-gray-400 shadow-lg"
          required
        />
      </div>
        
      <motion.button
        type="submit"
        disabled={isSubmitting}
        whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(108, 99, 255, 0.5)" }}
        whileTap={{ scale: 0.97 }}
        className={`relative w-full md:w-auto px-8 py-4 rounded-lg font-bold text-lg transition-all duration-300 overflow-hidden ${
          isSubmitting 
            ? 'bg-gray-600 cursor-not-allowed' 
            : 'bg-gradient-to-r from-primary to-accent-purple hover:shadow-lg hover:shadow-primary/40'
        }`}
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-shadow-glow">Envoi en cours...</span>
          </div>
        ) : (
          <span className="flex items-center justify-center">
            <span className="mr-2">✉️</span>
            <span className="text-shadow-contrast">M'avertir du lancement</span>
          </span>
        )}
        <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
      </motion.button>

      {/* Message de statut */}
      {submitStatus && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`text-sm p-4 rounded-lg ${
            submitStatus === 'success' 
              ? 'bg-green-900/30 text-green-300 border border-green-500/30' 
              : 'bg-red-900/30 text-red-300 border border-red-500/30'
          }`}
        >
          {submitStatus === 'success'
            ? "✓ Merci ! Vous serez informé(e) du lancement."
            : "✗ Une erreur est survenue. Veuillez réessayer."
          }
        </motion.div>
      )}

      <p className="text-sm text-gray-400 mt-3">
        En vous inscrivant, vous acceptez de recevoir nos communications par e-mail.
        <br/>
        <span className="text-gray-500 text-xs">Nous respectons votre vie privée et ne partagerons jamais vos informations.</span>
      </p>
    </form>
  );
};

export default NewsletterForm;
