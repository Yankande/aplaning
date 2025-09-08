import React, { useEffect, useState, useRef } from 'react';
import { motion, useScroll,
  //  useTransform,
    useMotionValueEvent } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle, 
  ArrowRight,
  Star,
  Shield,
  Smartphone,
  Zap,
  HeadphonesIcon,
  PlayCircle,
  // Award,
  // Globe,
  Phone,
  Mail,
  MapPin,
  ChevronDown
} from 'lucide-react';
import { AnimatedText } from '@/components/animations/AnimatedText';
import ParallaxEffect from '@/components/animations/ParallaxEffect';
import { GlowingButton } from '@/components/animations/GlowingButton';
//import GlitterBackground from '@/components/animations/GlitterBackground';
// import FadeInSection from '@/components/animations/FadeInSection';
// import ParallaxText from '@/components/animations/ParallaxText';
import MagneticElement from '@/components/animations/MagneticElement';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CardHoverEffect from '@/components/animations/CardHoverEffect';

const HomePageNew: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  
  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Scroll detection for navbar effect
  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  useEffect(() => {
    
    // Observer pour les sections actives
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Active section logic peut être ajoutée ici silencieusement
          }
        });
      },
      { threshold: 0.3 }
    );

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  const features = [
    {
      icon: Calendar,
      title: 'Prise de rendez-vous en ligne',
      description: 'Vos clients réservent directement sur votre planning 24h/24, 7j/7',
      color: 'bg-blue-500'
    },
    {
      icon: Clock,
      title: 'Gestion automatisée',
      description: 'Définissez vos disponibilités une fois, le système gère tout automatiquement',
      color: 'bg-green-500'
    },
    {
      icon: Smartphone,
      title: 'Interface mobile optimisée',
      description: 'Vos clients accèdent facilement depuis n\'importe quel appareil',
      color: 'bg-purple-500'
    },
    {
      icon: Shield,
      title: 'Données sécurisées RGPD',
      description: 'Conformité totale RGPD avec hébergement sécurisé',
      color: 'bg-red-500'
    },
    {
      icon: Zap,
      title: 'Rappels automatiques',
      description: 'Réduisez les no-shows avec des notifications automatiques',
      color: 'bg-yellow-500'
    },
    {
      icon: HeadphonesIcon,
      title: 'Support dédié',
      description: 'Accompagnement personnalisé pour optimiser votre planning',
      color: 'bg-indigo-500'
    }
  ];

  // ...existing code...

  const pricingPlans = [
    {
      name: 'Starter',
      price: '00',
      period: '/mois',
      features: [
        'Jusqu\'à 100 RDV/mois',
        'Interface client basique',
        'Notifications email',
        'Support email'
      ],
      color: 'border-blue-200',
      buttonColor: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      name: 'Professional',
      price: '49',
      period: '/mois',
      features: [
        'RDV illimités',
        'Interface personnalisée',
        'SMS + Email',
        'Intégration calendrier',
        'Support prioritaire'
      ],
      color: 'border-purple-500 ring-2 ring-purple-500',
      buttonColor: 'bg-purple-500 hover:bg-purple-600',
      popular: true
    },
    {
      name: 'Enterprise',
      price: '99',
      period: '/mois',
      features: [
        'Multi-établissements',
        'API complète',
        'Support 24/7',
        'Rapports avancés',
        'Formation personnalisée'
      ],
      color: 'border-gray-200',
      buttonColor: 'bg-gray-500 hover:bg-gray-600'
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Marie Dubois',
      role: 'Psychiatre libérale',
      content: 'aplanning a révolutionné l\'organisation de mon cabinet. Mes patients adorent pouvoir réserver en ligne.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Thomas Moraux',
      role: 'Project Manager',
      content: 'Excellent outil qui me fait gagner énormément de temps. Le taux d\'annulation a chuté de 40%.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Sophie Martin',
      role: 'Kinésithérapeute',
      content: 'Interface très intuitive. Mes patients s\'adaptent facilement et j\'ai plus de temps pour eux.',
      rating: 5,
      avatar: 'https://randomuser.me/api/portraits/women/65.jpg'
    }
  ];

  // const stats = [
  //   { number: '15,000+', label: 'Rendez-vous gérés', icon: Calendar },
  //   { number: '800+', label: 'Professionnels partenaires', icon: Users },
  //   { number: '98%', label: 'Satisfaction client', icon: Award },
  //   { number: '24/7', label: 'Disponibilité', icon: Globe }
  // ];

  return (
    <div className="min-h-screen w-full h-full overflow-x-hidden bg-white">
      {/* Navbar flottante qui apparaît au scroll */}
      <motion.nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: scrolled ? 0 : -100, opacity: scrolled ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <motion.div 
            className="flex items-center"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Calendar className="h-7 w-7 text-blue-600 mr-2" />
            <span className="font-bold text-blue-900 text-lg">APLANNING</span>
          </motion.div>
          <motion.div 
            className="hidden md:flex space-x-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, staggerChildren: 0.1 }}
          >
            <a href="#features" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Fonctionnalités</a>
            <a href="#form-builder" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Form Builder</a>
            <a href="#pricing" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Tarifs</a>
            <a href="#testimonials" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Témoignages</a>
            <a href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Contact</a>
          </motion.div>
          <motion.div 
            className="flex space-x-3"
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">Connexion</Link>
            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">Essai gratuit</Link>
          </motion.div>
        </div>
      </motion.nav>

      {/* Hero Section avec animation avancée */}
      <section id="hero" ref={heroRef} className="relative min-h-[90vh] w-full flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 sm:px-6 py-10 overflow-hidden" style={{ position: 'relative' }}>
        {/* Enhanced background pattern */}
        <motion.div 
          className="absolute inset-0 bg-grid-pattern opacity-5"
          style={{
            backgroundPosition: `calc(50% + ${mousePosition.x * 0.02}px) calc(50% + ${mousePosition.y * 0.02}px)`,
          }}
        ></motion.div>
        
        {/* Enhanced background blobs */}
        <motion.div 
          className="absolute top-20 left-10 w-96 h-96 bg-blue-300 rounded-full filter blur-3xl opacity-20"
          animate={{ 
            x: [0, 30, 0], 
            y: [0, 20, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ 
            duration: 8, 
            ease: "easeInOut", 
            repeat: Infinity,
          }}
        ></motion.div>
        
        <motion.div 
          className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300 rounded-full filter blur-3xl opacity-20"
          animate={{ 
            x: [0, -30, 0], 
            y: [0, -20, 0],
            scale: [1, 1.08, 1]
          }}
          transition={{ 
            duration: 10, 
            ease: "easeInOut", 
            repeat: Infinity,
            delay: 1
          }}
        ></motion.div>
        
        <motion.div 
          className="absolute top-1/3 right-1/4 w-64 h-64 bg-green-200 rounded-full filter blur-3xl opacity-10"
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 30, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 12, 
            ease: "easeInOut", 
            repeat: Infinity,
            delay: 2
          }}
        ></motion.div>
        
        {/* Floating elements in background with enhanced interactivity */}
        <ParallaxEffect offset={100} className="absolute right-[5%] top-[15%] hidden md:block">
          <motion.div
            className="w-16 h-16 rounded-lg bg-blue-100 border border-blue-200 shadow-md flex items-center justify-center"
            animate={{ 
              rotate: [0, 15, 0, -15, 0],
              scale: [1, 1.05, 1, 1.05, 1]
            }}
            transition={{ 
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            whileHover={{ scale: 1.2, rotate: 10 }}
          >
            <Clock className="h-8 w-8 text-blue-600" />
          </motion.div>
        </ParallaxEffect>
        
        <ParallaxEffect offset={-80} className="absolute left-[8%] bottom-[25%] hidden md:block">
          <motion.div
            className="w-16 h-16 rounded-full bg-purple-100 border border-purple-200 shadow-md flex items-center justify-center"
            animate={{ 
              rotate: [0, -10, 0, 10, 0],
              scale: [1, 1.1, 1, 1.1, 1]
            }}
            transition={{ 
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
            whileHover={{ scale: 1.2, boxShadow: "0 10px 25px -5px rgba(168, 85, 247, 0.4)" }}
          >
            <Users className="h-7 w-7 text-purple-600" />
          </motion.div>
        </ParallaxEffect>
        
        {/* New floating element for added visual interest */}
        <ParallaxEffect offset={60} className="absolute left-[30%] top-[20%] hidden md:block">
          <motion.div
            className="w-14 h-14 rounded-xl bg-green-100 border border-green-200 shadow-md flex items-center justify-center"
            animate={{ 
              rotate: [0, 8, 0, -8, 0],
              scale: [1, 1.05, 1, 1.05, 1]
            }}
            transition={{ 
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5
            }}
            whileHover={{ scale: 1.2, rotate: -5 }}
          >
            <CheckCircle className="h-7 w-7 text-green-600" />
          </motion.div>
        </ParallaxEffect>

        <motion.div
          className="w-full text-center relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          {/* Hero content with professional layout */}
          <div className="flex flex-col items-center justify-center">
            <motion.div
              className="flex justify-center mb-6"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <motion.div
                  className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center relative overflow-hidden shadow-xl"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                >
                  {/* Enhanced shimmering effect */}
                  <motion.div
                    className="absolute inset-0 bg-white opacity-0"
                    animate={{
                      opacity: [0, 0.1, 0.2, 0.1, 0],
                      scale: [1, 1.2, 1.3, 1.2, 1],
                      x: [-100, 100]
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 3,
                      ease: "easeInOut"
                    }}
                  />
                  <Calendar className="h-12 w-12 text-white relative z-10" />
                </motion.div>
                <motion.div
                  className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full shadow-lg flex items-center justify-center"
                  animate={{ 
                    y: [0, -5, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 1.5,
                    ease: "easeInOut"
                  }}
                >
                  <CheckCircle className="h-5 w-5 text-white" />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Enhanced Title Section */}
            <motion.div 
              className="mb-6 relative max-w-3xl mx-auto"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="relative inline-block">
                <motion.div
                  className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg blur-xl opacity-70"
                  animate={{ 
                    opacity: [0.5, 0.8, 0.5],
                    scale: [0.98, 1.01, 0.98]
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                />
                <motion.h1
                  className="relative text-4xl sm:text-5xl md:text-6xl font-extrabold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                  animate={{ 
                    textShadow: ['0 0 8px rgba(101, 31, 255, 0.1)', '0 0 16px rgba(101, 31, 255, 0.2)', '0 0 8px rgba(101, 31, 255, 0.1)']
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  APLANNING
                </motion.h1>
              </div>
              
              <motion.h2 
                className="text-xl sm:text-2xl md:text-3xl text-gray-700 font-semibold mt-2 mb-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                Gestion de Planning 
              </motion.h2>
              
              {/* Animated underline */}
              <motion.div
                className="h-1 w-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mt-3 mb-5"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "100px", opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7 }}
              />
            </motion.div>
            
            {/* Enhanced paragraph with gradient highlight words */}
            <motion.div
              className="bg-white/60 backdrop-blur-sm py-6 px-8 rounded-2xl  border border-white/80 max-w-3xl mx-auto mb-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9 }}
            >
              <motion.p
                className="text-base sm:text-lg md:text-xl text-gray-700 font-medium leading-relaxed"
              >
                Donnez à vos clients la possibilité de prendre 
                <motion.span 
                  className="inline-block mx-1 font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.3, duration: 0.4 }}
                >
                  rendez-vous en ligne
                </motion.span> 
                24h/24. Simplifiez votre gestion, réduisez les 
                <motion.span 
                  className="inline-block mx-1 font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.5, duration: 0.4 }}
                >
                  no-shows
                </motion.span> 
                et développez votre activité.
              </motion.p>
            </motion.div>
            
            {/* Enhanced CTA Buttons with improved animation */}
            <motion.div
              className="flex flex-col sm:flex-row gap-5 justify-center w-full max-w-2xl mx-auto mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1 }}
            >
              <Link to="/register" className="w-full sm:flex-1">
                <motion.div 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="h-full"
                >
                  <GlowingButton className="w-full h-full rounded-xl px-6 sm:px-8 py-3 text-base font-bold text-white shadow-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 hover:from-blue-700 hover:to-purple-700 transition-all duration-300">
                    <span className="flex items-center justify-center">
                      <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent font-extrabold mr-2">
                        Démarrer gratuitement
                      </span>
                      <motion.div
                        className="ml-2"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 2 }}
                      >
                        <ArrowRight className="h-5 w-5 text-pink-300 drop-shadow" />
                      </motion.div>
                    </span>
                  </GlowingButton>
                </motion.div>
              </Link>
              <Link to="/register" className="w-full sm:flex-1">
                <motion.div 
                  whileHover={{ scale: 1.03 }} 
                  whileTap={{ scale: 0.97 }}
                  className="relative h-full"
                >
                  <motion.div className="absolute inset-0 bg-gradient-to-r from-blue-200 to-purple-200 rounded-xl blur-md opacity-50" />
                  <Button 
                    variant="outline" 
                    className="relative w-full h-full text-base px-6 sm:px-8 py-3 border-2 border-blue-300 text-blue-700 hover:bg-blue-50 bg-white/90 backdrop-blur-sm rounded-xl z-10 font-bold"
                  >
                    <PlayCircle className="mr-2 h-5 w-5" />
                    Voir la démo
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
            
            {/* Enhanced Stats with counter effect */}
            {/* <motion.div
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 lg:gap-8 max-w-6xl mx-auto relative z-20"
              
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.2 }
                }
              }}
            > */}
              {/* {stats.map((stat, index) => (
                <ScrollReveal key={index}>
                  <motion.div
                    className="bg-white backdrop-blur-md rounded-xl p-5 sm:p-6 shadow-xl border border-gray-100 hover:border-blue-200 transition-all duration-300 hover:shadow-2xl flex flex-col items-center justify-center h-full"
                    whileHover={{ 
                      y: -8, 
                      scale: 1.03,
                      boxShadow: "0 25px 35px -12px rgba(0, 0, 0, 0.2)"
                    }}
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { 
                        opacity: 1, 
                        y: 0,
                        transition: { 
                          type: "spring", 
                          stiffness: 300, 
                          damping: 20, 
                          delay: 0.1 * index 
                        } 
                      }
                    }}
                  >
                    <motion.div 
                      className="flex justify-center mb-4"
                      animate={{ 
                        rotate: [0, 5, 0, -5, 0],
                      }}
                      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: index * 0.5 }}
                    >
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg relative">
                        <motion.div 
                          className="absolute inset-0 rounded-xl bg-white opacity-30"
                          animate={{ 
                            scale: [1, 1.2, 1],
                            opacity: [0.3, 0.1, 0.3]
                          }}
                          transition={{ 
                            duration: 2, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                          }}
                        />
                        <stat.icon className="h-8 w-8 text-white" />
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-center mb-1"
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 + index * 0.1 }}
                    >
                      {stat.number}
                    </motion.div>
                    
                    <motion.div 
                      className="text-gray-600 font-medium text-center text-sm sm:text-base"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                    >
                      {stat.label}
                    </motion.div>
                  </motion.div>
                </ScrollReveal>
              ))} */}
            {/* </motion.div> */}
          </div>
        </motion.div>

        {/* Enhanced scroll indicator avec espace amélioré */}
        <motion.div
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3, duration: 0.8 }}
        >
          <motion.div 
            className="flex flex-col items-center gap-3 cursor-pointer group"
            onClick={() => {
              document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
            }}
            whileHover={{ scale: 1.1 }}
          >
           
            
            <motion.div
              className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center"
              animate={{ 
                y: [0, 5, 0],
                boxShadow: [
                  "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                ]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            >
              <ChevronDown className="h-6 w-6 text-blue-600 group-hover:text-purple-600 transition-colors" />
              <motion.div 
                className="absolute inset-0 rounded-full border-2 border-blue-400"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.8, 0, 0.8]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Section Drag & Drop Form Builder Feature */}
      <section id="form-builder" className="py-20 sm:py-24 bg-gradient-to-br from-purple-50 via-blue-50 to-white w-full overflow-hidden relative" style={{ position: 'relative' }}>
        {/* Background elements */}
        <motion.div 
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-purple-100 filter blur-3xl opacity-30"
          animate={{ 
            rotate: [0, 180],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
    <motion.div 
      className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-blue-100 filter blur-3xl opacity-30"
      animate={{ 
        rotate: [180, 0],
        scale: [1, 1.15, 1]
      }}
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
    />
    
    {/* Path lines */}
    <svg className="absolute left-0 right-0 top-0 h-20 w-full" viewBox="0 0 1000 100" preserveAspectRatio="none">
      <motion.path 
        d="M0,0 C300,100 700,0 1000,100 L1000,0 Z" 
        fill="#ffffff"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
    </svg>

  <div className="w-full px-4 max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 relative z-10">
          <div className="flex-1 flex flex-col justify-center items-start gap-4">
            <motion.div
              className="inline-block mb-3"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 10 }}
            >
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium px-4 py-1 rounded-full">
                Nouveau
              </div>
            </motion.div>
            
            <motion.h2
              className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2 text-left"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              Créez vos formulaires sur-mesure en Drag & Drop
            </motion.h2>
            <motion.p
              className="text-base text-gray-600 max-w-xl mb-4 text-left"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Glissez-déposez des champs pour créer des formulaires dynamiques adaptés à vos besoins.
              Personnalisez chaque aspect pour offrir une expérience fluide à vos clients.
            </motion.p>
            
            <motion.div 
              className="grid grid-cols-2 gap-3 w-full max-w-md mb-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.15 }
                }
              }}
            >
              {[
                { icon: "text_fields", label: "Champ Texte", color: "bg-purple-100 text-purple-700" },
                { icon: "radio_button_checked", label: "Choix Multiple", color: "bg-yellow-100 text-yellow-700" },
                { icon: "calendar_today", label: "Sélection Date", color: "bg-green-100 text-green-700" },
                { icon: "email", label: "Email", color: "bg-red-100 text-red-700" }
              ].map((item, index) => (
                <motion.div 
                  key={index}
                  className={`${item.color} px-4 py-3 rounded-lg font-semibold shadow-md flex items-center gap-2`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5, transition: { type: "spring", stiffness: 300 } }}
                >
                  <i className="material-icons-outlined">{item.icon}</i>
                  {item.label}
                </motion.div>
              ))}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Link to="/features/form-builder">
                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg py-2 sm:py-3 px-4 sm:px-6 hover:shadow-lg transition-all text-sm sm:text-base font-medium">
                  <span className="flex items-center">
                    Découvrir le Form Builder
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                </Button>
              </Link>
            </motion.div>
          </div>
          
          <div className="flex-1 flex flex-col gap-6 items-center justify-center bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-purple-100 relative">
            {/* Form Builder Preview with enhanced visual elements */}
            <motion.div 
              className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center shadow-lg text-white"
              animate={{ rotate: [0, 10, 0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-xl font-bold">+</span>
            </motion.div>
            
            <motion.div 
              className="w-full bg-white rounded-xl shadow-lg p-4 border border-gray-100"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center mb-4 border-b border-gray-200 pb-3">
                <div className="w-6 h-6 rounded-md bg-purple-600 flex items-center justify-center mr-3">
                  <span className="text-white text-sm font-bold">F</span>
                </div>
                <h3 className="font-bold text-gray-800">Formulaire de Rendez-vous</h3>
              </div>
              
              {/* Form Fields */}
              <motion.div
                className="space-y-3"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.15, delayChildren: 0.3 }
                  }
                }}
              >
                <motion.div 
                  className="p-3 rounded-lg border border-gray-200 bg-gray-50"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                  <div className="h-8 bg-white rounded border border-gray-300"></div>
                </motion.div>
                
                <motion.div 
                  className="p-3 rounded-lg border border-purple-200 bg-purple-50"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <div className="h-8 bg-white rounded border border-purple-300"></div>
                </motion.div>
                
                <motion.div 
                  className="p-3 rounded-lg border border-green-200 bg-green-50"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date souhaitée</label>
                  <div className="h-8 bg-white rounded border border-green-300 flex items-center justify-end pr-2">
                    <Calendar className="h-4 w-4 text-green-600" />
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
            
            {/* Animated drag & drop effect */}
            <motion.div 
              className="flex items-center justify-between w-full"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <motion.div
                className="flex space-x-2"
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <motion.div 
                  drag
                  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                  className="w-12 h-10 bg-yellow-100 border border-yellow-300 rounded-lg flex items-center justify-center shadow-sm cursor-grab"
                >
                  <span className="material-icons-outlined text-sm text-yellow-700">check_box</span>
                </motion.div>
                
                <motion.div 
                  drag
                  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                  className="w-12 h-10 bg-blue-100 border border-blue-300 rounded-lg flex items-center justify-center shadow-sm cursor-grab"
                >
                  <span className="material-icons-outlined text-sm text-blue-700">short_text</span>
                </motion.div>
              </motion.div>
              
              <motion.div
                className="flex items-center text-sm text-gray-500"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                  y: [0, -3, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="material-icons-outlined mr-1 text-base">touch_app</span>
                Glissez pour ajouter
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
      <section id="features" className="py-16 sm:py-20 bg-white w-full relative overflow-hidden" style={{ position: 'relative' }}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        
        {/* Path lines */}
        <svg className="absolute left-0 right-0 top-0 h-20 w-full" viewBox="0 0 1000 100" preserveAspectRatio="none">
          <motion.path 
            d="M0,100 C300,0 700,100 1000,0 L1000,100 Z" 
            fill="#f5f3ff"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
        </svg>
        
        <motion.div
          className="absolute -left-40 top-40 w-80 h-80 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
          animate={{ 
            x: [0, 60, 0],
            y: [0, -40, 0],
          }}
          transition={{ 
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        <motion.div
          className="absolute -right-40 bottom-40 w-80 h-80 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
          animate={{ 
            x: [0, -60, 0],
            y: [0, 40, 0],
          }}
          transition={{ 
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      
        <div className="w-full px-4 max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <motion.div
              className="inline-block mb-3"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 10 }}
            >
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium px-4 py-1 rounded-full">
                Fonctionnalités
              </div>
            </motion.div>
            
            <AnimatedText
              text="Fonctionnalités qui transforment votre activité"
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-3"
              once={true}
            />
            
            <motion.p
              className="text-base text-gray-600 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Découvrez comment aplanning peut révolutionner la gestion de vos rendez-vous
              et optimiser votre relation client.
            </motion.p>
          </div>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.2 }
              }
            }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ 
                  type: "spring", 
                  stiffness: 50, 
                  damping: 8, 
                  delay: index * 0.1 
                }}
                whileHover={{ 
                  scale: 1.02, 
                  transition: { type: "spring", stiffness: 400, damping: 10 } 
                }}
              >
                <Card className="group border border-gray-100 hover:border-transparent transition-all duration-500 shadow-lg hover:shadow-2xl overflow-hidden relative h-full">
                  {/* Gradient overlay on hover */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-500"
                    style={{ background: `linear-gradient(135deg, ${feature.color.replace('bg-', '')}, transparent)` }}
                  />
                  
                  <CardHeader className="text-center pb-2 relative">
                    <motion.div
                      className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg relative`}
                      whileHover={{ scale: 1.15, rotate: 8 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      {/* Icon shine effect */}
                      <motion.div 
                        className="absolute inset-0 bg-white opacity-0 rounded-2xl"
                        animate={{ 
                          opacity: [0, 0.3, 0],
                          scale: [1, 1.2, 1],
                          rotate: [0, 5, 0]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity, 
                          repeatDelay: index % 2 ? 2 : 3,
                          ease: "easeInOut" 
                        }}
                      />
                      <feature.icon className="h-8 w-8 text-white relative z-10" />
                    </motion.div>
                    <CardTitle className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-center leading-relaxed">
                      {feature.description}
                    </p>
                    
                    {/* Learn more link with animation */}
                    <motion.div 
                      className="mt-4 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={{ y: 10 }}
                      whileHover={{ y: 0 }}
                    >
                      <Link to="/about" className="text-blue-600 font-medium inline-flex items-center">
                        En savoir plus 
                        <motion.div
                          animate={{ x: [0, 4, 0] }}
                          transition={{ repeat: Infinity, repeatDelay: 1, duration: 0.6 }}
                        >
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </motion.div>
                      </Link>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

  {/* Section Tarifs avec motion */}
  <section id="pricing" className="py-16 sm:py-20 bg-gray-50 w-full relative overflow-hidden" style={{ position: 'relative' }}>
        {/* Background elements */}
        <motion.div 
          className="absolute inset-0 bg-grid-pattern opacity-5"
          animate={{
            backgroundPosition: ["0px 0px", "40px 40px"]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
        />
        
        <motion.div 
          className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent"
          animate={{ 
            opacity: [0.2, 0.5, 0.2],
            backgroundSize: ["100% 1px", "200% 1px", "100% 1px"],
            backgroundPosition: ["0% 0%", "100% 0%", "0% 0%"]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <motion.div 
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"
          animate={{ 
            opacity: [0.2, 0.5, 0.2],
            backgroundSize: ["100% 1px", "200% 1px", "100% 1px"],
            backgroundPosition: ["100% 0%", "0% 0%", "100% 0%"]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
        
        <div className="w-full px-4 max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <motion.div
              className="inline-block mb-3"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 10 }}
            >
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium px-4 py-1 rounded-full">
                Tarification
              </div>
            </motion.div>
            
            <AnimatedText
              text="Tarifs transparents et flexibles"
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-3"
              once={true}
            />
            
            <motion.p
              className="text-base text-gray-600 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Choisissez la formule qui correspond à vos besoins. Sans engagement, commencez gratuitement.
            </motion.p>
          </div>
          
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.2 }
              }
            }}
          >
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ 
                  type: "spring", 
                  stiffness: 50, 
                  damping: 8, 
                  delay: index * 0.15 
                }}
                whileHover={{ 
                  y: -8,
                  transition: { type: "spring", stiffness: 300, damping: 10 }
                }}
                className="relative"
              >
                {/* Card background glow effect for popular plan */}
                {plan.popular && (
                  <motion.div 
                    className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl opacity-20 blur-xl"
                    animate={{ 
                      opacity: [0.15, 0.3, 0.15],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}
                
                <Card className={`relative ${plan.color} hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-xl border-0 shadow-lg ${plan.popular ? 'bg-white z-10' : 'bg-white/80 backdrop-blur-sm'}`}>
                  {plan.popular && (
                    <motion.div
                      className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                      initial={{ scale: 0.8, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="relative">
                        <motion.div 
                          className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full opacity-50 blur-sm"
                          animate={{ 
                            opacity: [0.3, 0.6, 0.3],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        />
                        {/* <span className="relative bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                          Plus populaire
                        </span> */}
                      </div>
                    </motion.div>
                  )}
                  
                  <CardHeader className="text-center pb-4">
                    <CardTitle className="text-xl font-bold text-gray-900 mb-1">
                      {plan.name}
                    </CardTitle>
                    <div className="flex items-center justify-center">
                      <span className="text-gray-500 font-medium mr-1">€</span>
                      <motion.div
                        className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                        initial={{ scale: 0.9 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ 
                          type: "spring",
                          stiffness: 200,
                          delay: 0.1 + index * 0.1
                        }}
                      >
                        {plan.price}
                      </motion.div>
                      <span className="text-lg text-gray-600 font-normal ml-1">{plan.period}</span>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <motion.ul 
                      className="space-y-2"
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: {
                          transition: { staggerChildren: 0.05, delayChildren: 0.2 + index * 0.1 }
                        }
                      }}
                    >
                      {plan.features.map((feature, featureIndex) => (
                        <motion.li 
                          key={featureIndex} 
                          className="flex items-center"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <motion.div 
                            className="h-5 w-5 flex-shrink-0 mr-3"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.5, delay: 0.3 + featureIndex * 0.1 }}
                          >
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          </motion.div>
                          <span className="text-gray-700">{feature}</span>
                        </motion.li>
                      ))}
                    </motion.ul>
                    
                    <Link to="/register" className="w-full">
                      <GlowingButton className="w-full rounded-xl py-2 sm:py-3 text-sm sm:text-base font-medium">
                        <span className="flex items-center justify-center">
                          Choisir ce plan
                          <motion.div
                            className="ml-2"
                            animate={{ x: [0, 3, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 1 }}
                          >
                            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                          </motion.div>
                        </span>
                      </GlowingButton>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

  {/* Section Témoignages avec motion */}
  <section id="testimonials" className="py-16 sm:py-20 bg-white w-full relative overflow-hidden" style={{ position: 'relative' }}>
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 opacity-5 bg-gradient-to-br from-blue-100 via-transparent to-purple-100"
          animate={{ 
            background: [
              'radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.05) 0%, rgba(147, 197, 253, 0.05) 25%, transparent 50%)',
              'radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.05) 0%, rgba(147, 197, 253, 0.05) 25%, transparent 50%)',
              'radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.05) 0%, rgba(167, 139, 250, 0.05) 25%, transparent 50%)',
              'radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.05) 0%, rgba(167, 139, 250, 0.05) 25%, transparent 50%)',
              'radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.05) 0%, rgba(147, 197, 253, 0.05) 25%, transparent 50%)',
            ]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <div className="w-full px-4 max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-10">
            <motion.div
              className="inline-block mb-3"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 10 }}
            >
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium px-4 py-1 rounded-full">
                Témoignages
              </div>
            </motion.div>
            
            <AnimatedText
              text="Ils nous font confiance"
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-3"
              once={true}
            />
            
            <motion.p
              className="text-base text-gray-600 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Découvrez pourquoi des milliers de professionnels choisissent aplanning pour 
              simplifier leur gestion de rendez-vous au quotidien
            </motion.p>
          </div>
          
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.2 }
              }
            }}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ 
                  type: "spring",
                  stiffness: 50,
                  damping: 8,
                  delay: index * 0.1
                }}
                whileHover={{ 
                  scale: 1.03,
                  transition: { type: "spring", stiffness: 300 }
                }}
              >
                <Card className="h-full relative overflow-hidden bg-white hover:shadow-xl transition-all duration-500 border border-gray-100 rounded-xl">
                  {/* Background quote design */}
                  <motion.div 
                    className="absolute -right-6 -bottom-6 text-[120px] font-serif text-blue-100 leading-none z-0"
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    "
                  </motion.div>
                  
                  <CardContent className="p-6 relative z-10">
                    <motion.div 
                      className="flex mb-3"
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ 
                        type: "spring",
                        stiffness: 200,
                        damping: 10,
                        delay: 0.1
                      }}
                    >
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ 
                            delay: 0.3 + i * 0.1,
                            type: "spring",
                            stiffness: 200
                          }}
                        >
                          <Star className="h-5 w-5 mr-1 text-yellow-400 fill-current" />
                        </motion.div>
                      ))}
                    </motion.div>
                    
                    <motion.p 
                      className="text-gray-700 mb-6 leading-relaxed relative"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      <span className="italic font-light text-lg text-gray-400 absolute -top-2 -left-1">"</span>
                      {testimonial.content}
                      <span className="italic font-light text-lg text-gray-400 absolute -bottom-4 ml-1">"</span>
                    </motion.p>
                    
                    <motion.hr 
                      className="mb-4 border-gray-100"
                      initial={{ width: 0 }}
                      whileInView={{ width: "100%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                    />
                    
                    <motion.div 
                      className="flex items-center"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                    >
                      <div className="relative">
                        <motion.div
                          className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-50 blur-sm"
                          animate={{ 
                            scale: [1, 1.05, 1],
                            opacity: [0.5, 0.3, 0.5]
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                        <img 
                          src={testimonial.avatar} 
                          alt={testimonial.name}
                          className="w-12 h-12 rounded-full mr-3 object-cover border-2 border-white relative"
                        />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{testimonial.name}</div>
                        <div className="text-blue-600 text-sm">{testimonial.role}</div>
                      </div>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

  {/* Section Contact avec motion */}
  <section id="contact" className="py-16 sm:py-20 bg-gradient-to-br from-blue-600 to-purple-600 w-full relative overflow-hidden" style={{ position: 'relative' }}>
        {/* Animated particle background */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-white opacity-20"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, Math.random() * -100],
                opacity: [0.2, 0],
                scale: [1, 0]
              }}
              transition={{
                duration: 2 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
        
        {/* Light streaks */}
        <motion.div
          className="absolute h-[1px] w-[200px] bg-blue-200 opacity-50 blur-sm"
          style={{ top: '30%', left: '5%', transform: 'rotate(35deg)' }}
          animate={{
            opacity: [0, 0.5, 0],
            width: ['0px', '300px', '0px'],
            x: [0, 300, 600]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 2
          }}
        />
        
        <motion.div
          className="absolute h-[1px] w-[200px] bg-purple-200 opacity-50 blur-sm"
          style={{ top: '70%', right: '5%', transform: 'rotate(-35deg)' }}
          animate={{
            opacity: [0, 0.5, 0],
            width: ['0px', '300px', '0px'],
            x: [0, -300, -600]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 3,
            delay: 1.5
          }}
        />
        
      

        <div className="w-full text-center px-4 max-w-4xl mx-auto relative z-10">
          <MagneticElement className="inline-block mb-3 cursor-pointer" strength={15}>
            <motion.div
              className="bg-white/90 text-blue-600 text-sm font-medium px-5 py-2 rounded-full shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              Démarrer maintenant
            </motion.div>
          </MagneticElement>
          
          <AnimatedText
            text="Prêt à transformer votre activité ?"
            className="text-3xl md:text-5xl font-bold text-white mb-6"
            once={true}
          />
          
          <motion.p
            className="text-base md:text-xl text-blue-50 mb-10 max-w-3xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Rejoignez des milliers de professionnels qui ont déjà optimisé leur gestion de rendez-vous
            et amélioré leur relation client grâce à aplanning
          </motion.p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
            {[
              { 
                icon: Phone, 
                title: "Téléphone", 
                content: "+32 2 123 45 67",
                delay: 0,
                color: "bg-gradient-to-br from-blue-500 to-blue-700"
              },
              { 
                icon: Mail, 
                title: "Email", 
                content: "contact@aplanning.eu",
                delay: 0.1,
                color: "bg-gradient-to-br from-purple-500 to-purple-700"
              },
              { 
                icon: MapPin, 
                title: "Adresse", 
                content: "Belgique",
                delay: 0.2,
                color: "bg-gradient-to-br from-green-500 to-green-700"
              }
            ].map((item, index) => (
              <CardHoverEffect key={index} containerClassName="h-full">
                <div className="h-full w-full bg-gradient-to-br from-white/50 to-white/40 backdrop-blur-lg rounded-xl p-8 text-center border border-white/30 shadow-lg">
                  <motion.div 
                    className={`w-16 h-16 ${item.color} rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    animate={{ 
                      boxShadow: ['0px 4px 15px rgba(0, 0, 0, 0.1)', '0px 8px 30px rgba(0, 0, 0, 0.2)', '0px 4px 15px rgba(0, 0, 0, 0.1)']
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <item.icon className="h-7 w-7 text-white" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-blue-600 mb-3">{item.title}</h3>
                  <p className="text-lg text-black font-bold">{item.content}</p>
                </div>
              </CardHoverEffect>
            ))}
          </div>
          
          <motion.div
            className="flex flex-col sm:flex-row gap-6 justify-center w-full"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            <Link to="/register" className="w-full sm:w-auto">
              <motion.div
                className="relative group overflow-hidden rounded-xl"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <motion.div className="absolute inset-0 bg-white opacity-10 group-hover:opacity-20 transition-opacity duration-300" />
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/40 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                />
                <Button size="default" className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-8 py-2 sm:py-4 bg-white text-blue-600 hover:text-blue-700 relative z-10 font-bold shadow-xl">
                  <span className="flex items-center justify-center">
                    Commencer maintenant
                    <motion.div
                      className="ml-2"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, repeatDelay: 1, duration: 0.8 }}
                    >
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </motion.div>
                  </span>
                </Button>
              </motion.div>
            </Link>
            
            <Link to="/contact" className="w-full sm:w-auto">
              <motion.div
                className="relative group overflow-hidden rounded-xl"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <motion.div 
                  className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition-colors duration-300 rounded-xl"
                />
                <Button variant="outline" size="default" className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-8 py-2 sm:py-4 border-2 border-white text-white hover:bg-white/10 relative z-10 font-bold">
                  Nous contacter
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePageNew;
