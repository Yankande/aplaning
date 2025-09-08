import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import rdvReducer from './slices/rdvSlice';
import formulaireReducer from './slices/formulaireSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    rdv: rdvReducer,
    formulaire: formulaireReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;