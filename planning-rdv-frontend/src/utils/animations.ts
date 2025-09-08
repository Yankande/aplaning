// Utilitaires pour la navigation et les animations de la landing page

export const smoothScrollTo = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
};

export const isElementInViewport = (el: Element) => {
  const rect = el.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
};

export const animateOnScroll = () => {
  const elements = document.querySelectorAll('[data-animate]');
  
  elements.forEach((element) => {
    if (isElementInViewport(element)) {
      const animationType = element.getAttribute('data-animate');
      element.classList.add(`animate-${animationType}`);
    }
  });
};

export const setupScrollIndicator = () => {
  const indicator = document.createElement('div');
  indicator.className = 'scroll-indicator';
  document.body.appendChild(indicator);
  
  const updateScrollIndicator = () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercentage = (scrollTop / scrollHeight) * 100;
    indicator.style.width = `${scrollPercentage}%`;
  };
  
  window.addEventListener('scroll', updateScrollIndicator);
  return () => {
    window.removeEventListener('scroll', updateScrollIndicator);
    document.body.removeChild(indicator);
  };
};

export const typewriterEffect = (element: HTMLElement, text: string, speed: number = 100) => {
  let i = 0;
  element.innerHTML = '';
  
  const timer = setInterval(() => {
    if (i < text.length) {
      element.innerHTML += text.charAt(i);
      i++;
    } else {
      clearInterval(timer);
    }
  }, speed);
  
  return timer;
};

export const parallaxEffect = (elements: NodeListOf<Element>) => {
  const handleScroll = () => {
    const scrolled = window.pageYOffset;
    
    elements.forEach((element, index) => {
      const rate = scrolled * (-0.5 + index * 0.1);
      (element as HTMLElement).style.transform = `translateY(${rate}px)`;
    });
  };
  
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
};

export const fadeInOnScroll = (elements: NodeListOf<Element>) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  elements.forEach((element) => {
    observer.observe(element);
  });
  
  return () => observer.disconnect();
};

export const countUpAnimation = (element: HTMLElement, target: number, duration: number = 2000) => {
  let start = 0;
  const startTime = performance.now();
  
  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    const current = Math.floor(start + (target - start) * progress);
    element.textContent = current.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  };
  
  requestAnimationFrame(animate);
};
