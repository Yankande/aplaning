import { useState, useEffect } from 'react';

/**
 * Custom hook pour gérer les media queries
 * @param query La media query à surveiller (ex: '(max-width: 768px)')
 * @returns boolean indiquant si la media query correspond
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);

  useEffect(() => {
    // Vérifier si window est disponible (pour éviter les erreurs SSR)
    if (typeof window === 'undefined') {
      return;
    }

    // Créer un objet MediaQueryList
    const media = window.matchMedia(query);

    // Mettre à jour l'état avec la valeur initiale
    setMatches(media.matches);

    // Définir le callback pour les changements
    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    // Ajouter l'écouteur d'événement
    if (media.addEventListener) {
      media.addEventListener('change', listener);
    } else {
      // Fallback pour anciens navigateurs
      media.addListener(listener);
    }

    // Nettoyage
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener('change', listener);
      } else {
        // Fallback pour anciens navigateurs
        media.removeListener(listener);
      }
    };
  }, [query]);

  return matches;
}

// Ajouter un export par défaut qui pointe vers la même fonction
export default useMediaQuery;
