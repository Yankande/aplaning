// Re-export tous les hooks pour simplifier les importations
export { useMediaQuery } from './use-media-query';
export { toast, useToast } from './use-toast';
export { useAutoRefreshToken } from './useAutoRefreshToken';
export { useNotifications } from './useNotifications';
// Exports spécifiques pour redux pour éviter les conflits
export { useAuth, useAppDispatch, useAppSelector } from './redux';
