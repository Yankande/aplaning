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
    <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6 w-full max-w-md mx-auto">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-color to-accent-purple rounded-xl blur opacity-30 group-hover:opacity-70 transition duration-700 group-hover:duration-200"></div>
        <div className="relative bg-white/50 backdrop-blur-sm rounded-xl p-1.5">
          <motion.div 
            className="flex items-center bg-white rounded-lg overflow-hidden shadow-inner"
            animate={{ boxShadow: isSubmitting ? "inset 0 2px 10px rgba(0,0,0,0.1)" : "inset 0 2px 5px rgba(0,0,0,0.05)" }}
          >
            <div className="flex-shrink-0 pl-4 text-primary-dark">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
            </div>
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Votre adresse email"
              className="relative w-full px-4 py-3 md:py-4 bg-transparent border-none focus:outline-none focus:ring-0 text-text-bright placeholder-text-medium/60 text-sm md:text-base font-medium"
              required
            />
          </motion.div>
        </div>
      </div>
        
      <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(108, 99, 255, 0.3)" }}
          whileTap={{ scale: 0.97 }}
          className={`relative w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-lg tracking-wide transition-all duration-300 overflow-hidden ${
            isSubmitting 
              ? 'bg-gray-400/70 cursor-not-allowed' 
              : 'bg-gradient-to-r from-primary-color via-primary-dark to-accent-purple text-white hover:shadow-lg hover:shadow-primary-color/20'
          }`}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-primary-color via-primary-dark to-accent-purple"
            animate={{
              backgroundPosition: isSubmitting ? ["0% 0%", "100% 0%"] : ["0% 0%"]
            }}
            transition={{
              duration: 1.5,
              repeat: isSubmitting ? Infinity : 0
            }}
            style={{
              backgroundSize: "200% 100%"
            }}
          />
          <motion.span className="relative">
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-shadow-glow">TRAITEMENT...</span>
              </div>
            ) : (
              <span className="text-shadow-contrast">REJOINDRE</span>
            )}
          </motion.span>
        </motion.button>
        
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, backgroundColor: "rgba(108, 99, 255, 0.1)" }}
          whileTap={{ scale: 0.97 }}
          className="w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-lg tracking-wide border-2 border-primary-light/30 text-primary-dark hover:border-primary-color/50 transition-colors"
          onClick={() => window.open('#', '_blank')}
        >
          EN SAVOIR PLUS
        </motion.button>
      </div>

      {/* Message de statut */}
      {submitStatus && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`text-sm md:text-base p-3 md:p-4 rounded-xl ${
            submitStatus === 'success' 
              ? 'bg-green-50/90 border border-green-500/30 text-green-700 font-medium' 
              : submitStatus === 'already-subscribed'
              ? 'bg-blue-50/90 border border-blue-500/30 text-blue-700 font-medium'
              : 'bg-red-50/90 border border-red-500/30 text-red-700 font-medium'
          }`}
        >
          {submitStatus === 'success'
            ? "✓ MERCI ! Vous recevrez nos actualités en avant-première."
            : submitStatus === 'already-subscribed'
            ? "ℹ️ Cet email est déjà inscrit à notre newsletter. Merci de votre intérêt !"
            : "✗ Une erreur est survenue. Veuillez réessayer."
          }
        </motion.div>
      )}

      <div className="flex flex-col space-y-4 mt-6">
        <div className="flex items-center justify-center sm:justify-start space-x-2">
          <motion.svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-4 w-4 md:h-5 md:w-5 text-primary-dark flex-shrink-0" 
            viewBox="0 0 20 20" 
            fill="currentColor"
            animate={{ rotate: [0, 15, 0, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
          </motion.svg>
          <p className="text-xs md:text-sm text-text-medium/80 font-medium text-center sm:text-left">
            Rejoignez <span className="font-semibold text-primary-dark">+5000 professionnels</span> déjà inscrits
          </p>
        </div>
        
        <p className="text-[10px] md:text-xs text-text-medium/60 font-medium text-center sm:text-left">
          En vous inscrivant, vous acceptez de recevoir nos communications. Vous pourrez vous désinscrire à tout moment.
        </p>
      </div>
    </form>
  );
};

export default NewsletterForm;
