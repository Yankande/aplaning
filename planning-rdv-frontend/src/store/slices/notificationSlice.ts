import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Notification } from '../../types';

interface NotificationState {
  notifications: Notification[];
}

const initialState: NotificationState = {
  notifications: [],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'read' | 'createdAt' | 'timestamp'>>) => {
      const now = new Date().toISOString();
      const notification: Notification = {
        id: Date.now().toString(),
        read: false,
        createdAt: now,
        timestamp: now,
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
    },
    
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
    
    // Helpers pour différents types de notifications
    addSuccessNotification: (state, action: PayloadAction<{ title: string; message: string; duree?: number }>) => {
      const now = new Date().toISOString();
      const notification: Notification = {
        id: Date.now().toString(),
        type: 'success',
        read: false,
        createdAt: now,
        timestamp: now,
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    
    addErrorNotification: (state, action: PayloadAction<{ title: string; message: string; duree?: number }>) => {
      const now = new Date().toISOString();
      const notification: Notification = {
        id: Date.now().toString(),
        type: 'error',
        read: false,
        createdAt: now,
        timestamp: now,
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    
    addWarningNotification: (state, action: PayloadAction<{ title: string; message: string; duree?: number }>) => {
      const now = new Date().toISOString();
      const notification: Notification = {
        id: Date.now().toString(),
        type: 'warning',
        read: false,
        createdAt: now,
        timestamp: now,
        title: action.payload.title,
        message: action.payload.message,
        duree: action.payload.duree,
      };
      state.notifications.push(notification);
    },
    
    addInfoNotification: (state, action: PayloadAction<{ title: string; message: string; duree?: number }>) => {
      const now = new Date().toISOString();
      const notification: Notification = {
        id: Date.now().toString(),
        type: 'info',
        read: false,
        createdAt: now,
        timestamp: now,
        title: action.payload.title,
        message: action.payload.message,
        duree: action.payload.duree,
      };
      state.notifications.push(notification);
    },
  },
});

export const {
  addNotification,
  removeNotification,
  clearAllNotifications,
  addSuccessNotification,
  addErrorNotification,
  addWarningNotification,
  addInfoNotification,
} = notificationSlice.actions;

export default notificationSlice.reducer;
