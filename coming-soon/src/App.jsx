import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import axios from 'axios';
import StarBackground from './components/StarBackground';
import FloatingObjects from './components/FloatingObjects';
import CountdownTimer from './components/CountdownTimer';
import NewsletterForm from './components/NewsletterForm';
import Socials from './components/Socials';
import WhiteParticles from './components/WhiteParticles';

// Register GSAP plugins
gsap.registerPlugin(TextPlugin);

function App() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const titleRef = useRef(null);

  useEffect(() => {
    // Animation du titre avec GSAP
    if (titleRef.current) {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }
      );
    }

    // Animation des éléments de texte avec GSAP
    const animateTextElements = () => {
      // Sélectionner tous les éléments de titre et texte importants
      const textElements = document.querySelectorAll('.fade-in-up');
      
      if (textElements.length > 0) {
        gsap.fromTo(
          textElements, 
          { opacity: 0, y: 30 },
          { 
            opacity: 1, 
            y: 0, 
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out',
            delay: 0.5
          }
        );
      }
      
      // Animation des lignes de séparation
      const dividers = document.querySelectorAll('.divider');
      if (dividers.length > 0) {
        gsap.fromTo(
          dividers, 
          { scaleX: 0 },
          { 
            scaleX: 1, 
            duration: 1.2,
            ease: 'power3.inOut',
            delay: 0.8,
            stagger: 0.2
          }
        );
      }
    };
    
    // Création des étoiles pour le fond
    const createStars = () => {
      const starsContainer = document.getElementById('stars-container');
      if (!starsContainer) return;
      
      // Vider le conteneur d'abord (au cas où il y aurait déjà des étoiles)
      starsContainer.innerHTML = '';

      for (let i = 0; i < 120; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        
        // Taille variable pour créer une sensation de profondeur
        const size = Math.random() * 3 + 1;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        
        // Opacité et délai variables
        star.style.opacity = `${Math.random() * 0.5 + 0.1}`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        star.style.animationDuration = `${Math.random() * 3 + 3}s`;
        
        starsContainer.appendChild(star);
      }
    };

    // Exécution des animations
    createStars();
    animateTextElements();
    
    // Nettoyage lors du démontage du composant
    return () => {
      // Arrêt des animations GSAP si nécessaire
      gsap.killTweensOf('.fade-in-up');
      gsap.killTweensOf('.divider');
    };
  }, []);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      // URL API: production vs développement
      const API_BASE_URL = process.env.NODE_ENV === 'production' 
        ? 'https://api.aplanning.eu/api'
        : 'http://localhost:5000/api';
        
      const response = await axios.post(`${API_BASE_URL}/newsletter/subscribe`, { email });
      
      if (response.data.alreadySubscribed) {
        setSubmitStatus('already-subscribed');
      } else {
        setSubmitStatus('success');
        setEmail('');
      }
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      // Réinitialiser le statut après 5 secondes
      setTimeout(() => setSubmitStatus(null), 5000);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden relative">
      {/* Conteneur pour les étoiles */}
      <div id="stars-container" className="absolute inset-0 z-0"></div>
      
      {/* Fond animé */}
      <StarBackground />
      
      {/* Particules blanches */}
      <WhiteParticles />
      
      {/* Objets flottants */}
      <FloatingObjects />
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        <header className="text-center mb-8 pt-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-2 relative"
          >
            <motion.div
              className="overflow-hidden h-10 md:h-14 relative"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 1 }}
            >
              <AnimatePresence>
                <motion.p
                  className="text-2xl md:text-4xl text-shadow-contrast tracking-[0.2em] font-medium absolute inset-0 flex items-center justify-center"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ 
                    delay: 0.5, 
                    duration: 0.8,
                    ease: [0.19, 1, 0.22, 1]
                  }}
                >
                  EUROPE <span className="mx-2">·</span> AFRIQUE <span className="mx-2">·</span>  
                </motion.p>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </header>
        
        {/* Section Caractéristiques - Placée en haut de la page */}
        <motion.div
          className="w-full mb-16 p-8 glass-effect rounded-xl border border-primary-light/20 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          {/* En-tête de la section */}
          <div className="w-full mb-10 text-center">
            <motion.h2
              className="text-3xl md:text-4xl font-bold mb-4 fancy-title"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              Caractéristiques
            </motion.h2>
            <div className="h-1 w-48 mx-auto bg-gradient-to-r from-primary-color to-accent-purple rounded-full mb-4"></div>
            <p className="text-lg text-text-medium max-w-3xl mx-auto">Découvrez comment PLANNING+ transforme la gestion de vos rendez-vous et plannings</p>
          </div>
          
          {/* Fonctionnalités principales en grille */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {[
              { 
                icon: "🔄", 
                title: "Formulaires drag & drop",
                description: "Créez des formulaires personnalisés par simple glisser-déposer, sans compétence technique"
              },
              { 
                icon: "📄", 
                title: "Exportation PDF avancée",
                description: "Générez automatiquement des documents PDF à partir de vos formulaires et rendez-vous"
              },
              { 
                icon: "🔔", 
                title: "Notifications intelligentes",
                description: "Alertes personnalisables pour vos clients et votre équipe par email et SMS"
              },
              { 
                icon: "📊", 
                title: "Tableaux de bord analytiques",
                description: "Visualisez les performances et optimisez la gestion de vos ressources"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="feature-item flex items-start space-x-4 p-5 border border-primary-light/10 rounded-xl bg-white/40 shadow-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.15, duration: 0.6 }}
                whileHover={{ 
                  scale: 1.03, 
                  boxShadow: "0 10px 25px rgba(108, 99, 255, 0.15)",
                  backgroundColor: "rgba(255, 255, 255, 0.7)"
                }}
              >
                <div className="feature-icon text-3xl rounded-full bg-gradient-to-br from-primary-light/30 to-primary-color/30 h-14 w-14 flex items-center justify-center shadow-inner flex-shrink-0">{feature.icon}</div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-primary-dark mb-2">{feature.title}</h4>
                  <p className="text-base text-text-medium">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Section gestion multi-utilisateurs */}
          <motion.div
            className="p-6 rounded-xl border border-primary-color/30 bg-gradient-to-r from-primary-light/20 to-accent-purple/20 shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            whileHover={{ boxShadow: "0 15px 30px rgba(108, 99, 255, 0.25)" }}
          >
            {/* En-tête multi-utilisateurs */}
            <div className="flex items-center mb-4 justify-center">
              <div className="text-4xl bg-white/60 rounded-full w-16 h-16 flex items-center justify-center shadow-inner mr-4">🔐</div>
              <h3 className="text-2xl font-bold text-primary-dark">Gestion multi-utilisateurs avancée</h3>
            </div>
            
            {/* Description */}
            <div className="bg-white/60 p-4 rounded-lg mb-6 shadow-sm">
              <p className="text-base text-text-medium text-center">Définissez des rôles sur mesure et des permissions granulaires pour votre équipe et vos clients. Contrôlez précisément l'accès à chaque élément de votre planning.</p>
            </div>
            
            {/* Badges fonctionnalités */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {[
                { name: "Rôles personnalisés", icon: "👥" },
                { name: "Permissions avancées", icon: "🛡️" },
                { name: "Gestion de groupes", icon: "👥" },
                { name: "Audit complet", icon: "📝" },
                { name: "Contrôle d'accès", icon: "🔒" },
                { name: "Tableau de bord admin", icon: "📊" }
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  className="bg-white/50 p-2 rounded-lg flex items-center text-sm shadow-sm"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.7 + idx * 0.1, duration: 0.5 }}
                  whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.8)", scale: 1.05 }}
                >
                  <span className="text-xl mr-2 flex-shrink-0">{item.icon}</span>
                  <span className="font-medium text-primary-dark">{item.name}</span>
                </motion.div>
              ))}
            </div>
            
            {/* Bouton d'action */}
            <div className="flex justify-center">
              <motion.button
                className="bg-primary-color hover:bg-primary-dark text-white py-2 px-6 rounded-full font-medium flex items-center shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                En savoir plus
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col justify-center space-y-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className="relative"
            >
            
            </motion.div>
            
            <motion.div
              className="mt-8 overflow-hidden"
            >
              <motion.p 
                className="text-2xl md:text-4xl leading-relaxed font-light tracking-wide"
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
              >
                <motion.span 
                  className="font-bold text-glow text-primary-dark inline-block"
                  animate={{ 
                    color: ["#5852D6", "#6C63FF", "#8A83FF", "#6C63FF", "#5852D6"],
                    textShadow: [
                      "0 0 8px rgba(108, 99, 255, 0.3)", 
                      "0 0 12px rgba(108, 99, 255, 0.5)", 
                      "0 0 8px rgba(108, 99, 255, 0.3)"
                    ]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  Révolutionnez
                </motion.span> la gestion de vos planning avec l'IA
                <motion.span 
                  className="block mt-4 overflow-hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.8 }}
                >
                  <motion.span 
                    className="font-semibold inline-block"
                    initial={{ y: 20 }}
                    animate={{ y: 0 }}
                    transition={{ delay: 1.4, duration: 0.6 }}
                  >
                    Optimisez
                  </motion.span> vos ressources avec une interface 
                  <motion.span 
                    className="font-bold inline-block"
                    initial={{ y: 20 }}
                    animate={{ y: 0 }}
                    transition={{ delay: 1.6, duration: 0.6 }}
                  > intuitive
                  </motion.span>
                </motion.span>
              </motion.p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 1 }}
              className="my-16"
            >
              <CountdownTimer targetDate="2025-12-31T00:00:00" />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="mt-12 glowing-border rounded-xl p-10 glass-effect card-3d shadow-[0_0_30px_rgba(255,255,255,0.05)]"
              whileHover={{ scale: 1.02, boxShadow: "0 10px 40px rgba(108, 99, 255, 0.2)" }}
            >
              <motion.div
                className="flex items-center justify-center gap-2 mb-4"
              >
                <motion.div 
                  className="h-[2px] w-8 bg-gradient-to-r from-transparent to-accent-purple"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "2rem", opacity: 1 }}
                  transition={{ delay: 1.3, duration: 0.6 }}
                />
                <motion.div 
                  className="h-3 w-3 rounded-full bg-gradient-to-br from-primary-color to-accent-purple"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                    boxShadow: [
                      "0 0 0 0 rgba(108, 99, 255, 0.2)",
                      "0 0 0 10px rgba(108, 99, 255, 0)",
                      "0 0 0 0 rgba(108, 99, 255, 0)"
                    ]
                  }}
                  transition={{
                    delay: 1.5,
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 1
                  }}
                />
                <motion.div 
                  className="h-[2px] w-8 bg-gradient-to-r from-accent-purple to-transparent"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "2rem", opacity: 1 }}
                  transition={{ delay: 1.3, duration: 0.6 }}
                />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="text-center mb-6"
              >
                <motion.div 
                  className="overflow-hidden relative mb-2"
                >
                  <motion.h3 
                    className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-primary-color via-accent-purple to-accent-blue bg-clip-text text-transparent"
                    initial={{ y: 40 }}
                    animate={{ y: 0 }}
                    transition={{ delay: 1.3, duration: 0.8, ease: "easeOut" }}
                  >
                    REJOIGNEZ LA RÉVOLUTION
                  </motion.h3>
                </motion.div>
                
                <motion.div
                  className="text-text-medium text-sm max-w-md mx-auto mb-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6, duration: 0.8 }}
                >
                  Soyez parmi les premiers à accéder à notre plateforme 
                  <motion.span
                    className="relative inline-block mx-1 font-bold"
                    whileHover={{ color: "#6C63FF" }}
                  >
                    innovante
                    <motion.span
                      className="absolute bottom-0 left-0 h-[2px] w-full bg-primary-color block"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      transition={{ duration: 0.6, delay: 2 }}
                    />
                  </motion.span> 
                  et bénéficiez d'avantages exclusifs.
                </motion.div>
                
                {/* Badges/tags animés */}
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {["ACCÈS PRIORITAIRE", "OFFRES SPÉCIALES", "SUPPORT DÉDIÉ"].map((tag, index) => (
                    <motion.span
                      key={index}
                      className="px-3 py-1 rounded-full text-xs font-medium border border-primary-light/30 bg-primary-light/10"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.7 + index * 0.1, duration: 0.5 }}
                      whileHover={{ 
                        scale: 1.05, 
                        backgroundColor: "rgba(108, 99, 255, 0.2)",
                        borderColor: "rgba(108, 99, 255, 0.4)"
                      }}
                    >
                      {tag}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, duration: 0.8 }}
                className="relative"
              >
                <motion.div
                  className="absolute -inset-1 bg-gradient-to-r from-primary-color to-accent-purple rounded-xl blur-md opacity-30"
                  animate={{
                    opacity: [0.2, 0.4, 0.2],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                />
                <div className="relative">
                  <NewsletterForm 
                    email={email} 
                    handleEmailChange={handleEmailChange} 
                    handleSubmit={handleSubmit} 
                    isSubmitting={isSubmitting}
                    submitStatus={submitStatus}
                  />
                </div>
              </motion.div>
              
              {/* Indicateur de confiance */}
              <motion.div 
                className="flex items-center justify-center mt-6 text-xs text-text-medium/70"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 116 0z" clipRule="evenodd" />
                </svg>
                Vos données sont 100% sécurisées et confidentielles
              </motion.div>
            </motion.div>

            <motion.div 
              className="mt-16 mb-10 w-full max-w-xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.2, duration: 0.8 }}
            >
              <Socials />
            </motion.div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="flex flex-col justify-center items-center"
          >
            <div className="w-full h-[500px] max-w-lg mx-auto relative">
              {/* Arrière-plan avec effet de gradient */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary-light/20 via-white to-accent-purple/20 blur-xl rounded-2xl opacity-80"></div>
              
              {/* Conteneur principal avec effet de verre */}
             
              
              {/* Section "Pour qui ?" avec exemples étendus */}
              <motion.div
                className="mt-10 glass-effect p-8 rounded-xl border border-primary-light/20 shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 0.8 }}
              >
                <div className="text-center mb-6">
                  <motion.h3 
                    className="text-3xl font-bold mb-3 fancy-title"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.6, duration: 0.6 }}
                  >
                    Pour qui ?
                  </motion.h3>
                  <div className="h-1 w-32 mx-auto bg-gradient-to-r from-primary-color to-accent-purple rounded-full mb-4"></div>
                  <p className="text-base text-text-medium max-w-lg mx-auto">PLANNING+ s'adapte à tous les secteurs d'activité qui nécessitent une gestion de rendez-vous et de plannings efficace</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-4">
                  {[
                    // Santé
                    { category: "Santé", items: [
                      { user: "Médecins généralistes", icon: "👨‍⚕️" },
                      { user: "Dentistes", icon: "🦷" },
                      { user: "Kinésithérapeutes", icon: "💆‍♂️" },
                      { user: "Psychologues", icon: "🧠" },
                      { user: "Cliniques", icon: "🏥" },
                      { user: "Laboratoires", icon: "🔬" }
                    ]},
                    // Beauté & Bien-être
                    { category: "Beauté & Bien-être", items: [
                      { user: "Salons de coiffure", icon: "💇‍♀️" },
                      { user: "Instituts de beauté", icon: "💅" },
                      { user: "Spas", icon: "♨️" },
                      { user: "Centres de massage", icon: "💆‍♀️" },
                      { user: "Centres de yoga", icon: "🧘‍♀️" }
                    ]},
                    // Services professionnels
                    { category: "Services professionnels", items: [
                      { user: "Avocats", icon: "⚖️" },
                      { user: "Consultants", icon: "💼" },
                      { user: "Agences immobilières", icon: "�" },
                      { user: "Comptables", icon: "🧮" },
                      { user: "Banques", icon: "🏦" }
                    ]},
                    // Éducation
                    { category: "Éducation", items: [
                      { user: "Écoles", icon: "🏫" },
                      { user: "Universités", icon: "🎓" },
                      { user: "Centres de formation", icon: "📚" },
                      { user: "Professeurs particuliers", icon: "�‍🏫" },
                      { user: "Coachs", icon: "🏆" }
                    ]},
                    // Services publics
                    { category: "Services publics", items: [
                      { user: "Administrations", icon: "🏛️" },
                      { user: "Mairies", icon: "🏢" },
                      { user: "Services sociaux", icon: "🤝" },
                      { user: "Bibliothèques", icon: "📖" }
                    ]},
                    // Loisirs
                    { category: "Loisirs", items: [
                      { user: "Clubs sportifs", icon: "⚽" },
                      { user: "Centres culturels", icon: "🎭" },
                      { user: "Musées", icon: "🏛️" },
                      { user: "Salles de spectacle", icon: "🎟️" }
                    ]}
                  ].map((category, catIdx) => (
                    <motion.div 
                      key={catIdx}
                      className="bg-white/40 p-4 rounded-xl shadow-sm"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.7 + catIdx * 0.15, duration: 0.6 }}
                      whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.6)", boxShadow: "0 10px 25px rgba(108, 99, 255, 0.15)" }}
                    >
                      <h4 className="font-bold text-primary-dark text-lg mb-2 border-b border-primary-light/20 pb-1">{category.category}</h4>
                      <div className="space-y-2">
                        {category.items.slice(0, 4).map((item, idx) => (
                          <motion.div 
                            key={idx}
                            className="flex items-center space-x-2 text-sm"
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.9 + (catIdx * 0.1) + (idx * 0.05), duration: 0.4 }}
                            whileHover={{ x: 3 }}
                          >
                            <span className="text-lg">{item.icon}</span>
                            <span className="text-text-medium">{item.user}</span>
                          </motion.div>
                        ))}
                        {category.items.length > 4 && (
                          <div className="text-xs text-primary-color font-medium italic mt-1">
                            +{category.items.length - 4} autres...
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <motion.div
                  className="text-center mt-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.5, duration: 0.8 }}
                >
                  <motion.button
                    className="bg-primary-color hover:bg-primary-dark text-white py-2 px-6 rounded-full font-medium shadow-md"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Découvrir toutes les possibilités
                  </motion.button>
                </motion.div>
              </motion.div>
              
              {/* Éléments de connexion décoratifs */}
              <motion.div 
                className="absolute top-4 right-4 z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
              >
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-light/20 via-white/30 to-primary-light/20 rounded-full signal-wave"></div>
                  <div className="absolute inset-3 bg-gradient-to-r from-primary-light/30 via-white/40 to-primary-light/30 rounded-full signal-wave" style={{ animationDelay: '0.5s' }}></div>
                  <div className="absolute inset-6 bg-gradient-to-r from-primary-light/40 via-white/50 to-primary-light/40 rounded-full signal-wave" style={{ animationDelay: '1s' }}></div>
                </div>
              </motion.div>
              
              <motion.div 
                className="absolute bottom-4 left-4 z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.7, duration: 1 }}
              >
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/20 via-white/30 to-accent-blue/20 rounded-full signal-wave" style={{ animationDelay: '0.7s' }}></div>
                  <div className="absolute inset-3 bg-gradient-to-r from-accent-blue/30 via-white/40 to-accent-blue/30 rounded-full signal-wave" style={{ animationDelay: '1.2s' }}></div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </main>

        <footer className="mt-32 text-center">
          <motion.div 
            className="glass-effect py-8 px-6 rounded-xl border border-primary-light/15 shadow-[0_10px_30px_rgba(255,255,255,0.07)]"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            whileHover={{ boxShadow: "0 15px 35px rgba(108, 99, 255, 0.15)" }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
            >
              <div className="flex items-center justify-center space-x-2 mb-4">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="h-1 w-1 rounded-full bg-primary-color"
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 1, 0.5]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.2,
                      ease: "easeInOut"
                    }}
                  />
                ))}
              </div>
              
              <p className="text-xl font-bold text-shadow-contrast">
                © {new Date().getFullYear()}{" "}
                <motion.span 
                  className="text-glow fancy-title inline-block"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  PLANNING+
                </motion.span>
              </p>
            </motion.div>
            
            <motion.div
              className="flex flex-wrap justify-center mt-6 gap-4 text-sm text-text-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8 }}
            >
           
            </motion.div>
          </motion.div>
        </footer>
      </div>
    </div>
  );
}

export default App;
