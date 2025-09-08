import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks/redux';
import { refreshToken } from '@/store/slices/authSlice';

export function useAutoRefreshToken() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!token) return;
    // Rafraîchit le token toutes les 10 minutes
    const interval = setInterval(() => {
      dispatch(refreshToken());
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [token, dispatch]);
}
