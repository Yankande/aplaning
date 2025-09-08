import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from '../store';

// Hooks typés pour Redux
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Hooks personnalisés pour l'authentification
export const useAuth = () => {
  const auth = useAppSelector((state) => state.auth);
  return auth;
};

// Hooks personnalisés pour les RDV
export const useRdv = () => {
  const rdv = useAppSelector((state) => state.rdv);
  return rdv;
};

// Hooks personnalisés pour les formulaires
export const useFormulaire = () => {
  const formulaire = useAppSelector((state) => state.formulaire);
  return formulaire;
};

// Hooks personnalisés pour les notifications
export const useNotifications = () => {
  const notifications = useAppSelector((state) => state.notifications);
  return notifications;
};
