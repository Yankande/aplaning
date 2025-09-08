import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import getConfig from '@/config/environment';

// Types
export interface User {
  _id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'CLIENT' | 'OPERATEUR' | 'ADMIN';
  telephone?: string;
  dateCreation: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// État initial
const getInitialState = (): AuthState => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  let user = null;
  
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (error) {
   // console.error('Erreur parsing user localStorage:', error);
    // Nettoyer si les données sont corrompues
    localStorage.removeItem('user');
  }
  
  return {
    user,
    token,
    isLoading: false,
    error: null,
    isAuthenticated: !!(token && user),
  };
};

const initialState: AuthState = getInitialState();

// Actions asynchrones
export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue }) => {
    try {
      // Récupérer le refresh token du localStorage
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (!refreshToken) {
        return rejectWithValue('Aucun refresh token disponible');
      }
      
      // Appeler la route correcte pour le refresh token
      const response = await fetch(`${getConfig.API_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
    //    console.error('Erreur refresh token:', data);
        return rejectWithValue(data.message || 'Erreur de rafraîchissement du token');
      }
      
      // Stocker les nouveaux tokens
      localStorage.setItem('token', data.data.token);
      
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }
      
      return { token: data.data.token, refreshToken: data.data.refreshToken };
    } catch (error: any) {
    //  console.error('Erreur réseau refresh token:', error);
      return rejectWithValue(error.message || 'Erreur de réseau');
    }
  }
);
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Envoyer les deux champs pour compatibilité backend
      const body = {
        email: credentials.email,
        password: credentials.password,
        motDePasse: credentials.password
      };
      
      console.log('Tentative de connexion avec:', credentials.email);
      
      const response = await fetch(`${getConfig.API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
     //   console.error('Erreur login:', data);
        return rejectWithValue(data.message || 'Erreur de connexion');
      }

      // Stocker le token et le refresh token dans localStorage
      localStorage.setItem('token', data.data.token);
      
      // Stocker le refresh token s'il est fourni
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
   //     console.log('Refresh token stocké');
      } else {
        console.warn('Aucun refresh token reçu du serveur');
      }
      
      return data.data; // Retourner data.data qui contient { user, token, refreshToken }
    } catch (error: any) {
//      console.error('Erreur réseau login:', error);
      return rejectWithValue(error.message || 'Erreur de réseau');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData: {
    email: string;
    motDePasse: string;
    nom: string;
    prenom: string;
    telephone?: string;
    password?: string;
  }, { rejectWithValue }) => {
    try {
      // Envoyer les deux champs pour compatibilité backend
      const body = {
        ...userData,
        password: userData.motDePasse || userData.password,
        motDePasse: userData.motDePasse || userData.password
      };
      const response = await fetch(`${getConfig.API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Erreur d\'inscription');
      }

      // Stocker le token dans localStorage
      localStorage.setItem('token', data.data.token);
      
      return data.data; // Retourner data.data qui contient { user, token }
    } catch (error) {
      return rejectWithValue('Erreur de réseau');
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;

      if (!token) {
        return rejectWithValue('Aucun token disponible');
      }

  const response = await fetch(`${getConfig.API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Erreur de récupération du profil');
      }

      return data;
    } catch (error) {
      return rejectWithValue('Erreur de réseau');
    }
  }
);

// Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action: PayloadAction<{ user: User; token: string; refreshToken?: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      if (action.payload.refreshToken) {
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get current user
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem('token');
      })
      // Refresh token
      .addCase(refreshToken.fulfilled, (state: AuthState, action: PayloadAction<{ token: string, refreshToken?: string }>) => {
        state.token = action.payload.token;
        state.isAuthenticated = !!action.payload.token && !!state.user;
        state.error = null;
      })
      .addCase(refreshToken.rejected, (state: AuthState, action: any) => {
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      });
  },
});

export const { logout, clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;