import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RdvState, RendezVous, TypeRendezVous, Creneau } from '../../types';
import { rendezVousService } from '../../services';

// Actions async
export const getMesRendezVous = createAsyncThunk(
  'rdv/getMesRendezVous',
  async (_, { rejectWithValue }) => {
    try {
      const response = await rendezVousService.getMesRendezVous();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Erreur lors de la récupération des rendez-vous');
    }
  }
);

export const annulerRendezVous = createAsyncThunk(
  'rdv/annulerRendezVous',
  async (rdvId: string, { rejectWithValue }) => {
    try {
      const response = await rendezVousService.annulerRendezVous(rdvId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Erreur lors de l\'annulation');
    }
  }
);

const initialState: RdvState = {
  rendezVous: [],
  mesRendezVous: [],
  rdvSelectionne: null,
  typesRdv: [],
  creneaux: [],
  creneauxDisponibles: [],
  isLoading: false,
  error: null,
};

const rdvSlice = createSlice({
  name: 'rdv',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    setRendezVous: (state, action: PayloadAction<RendezVous[]>) => {
      state.rendezVous = action.payload;
    },
    
    addRendezVous: (state, action: PayloadAction<RendezVous>) => {
      state.rendezVous.push(action.payload);
    },
    
    updateRendezVous: (state, action: PayloadAction<RendezVous>) => {
      const index = state.rendezVous.findIndex(rdv => rdv._id === action.payload._id);
      if (index !== -1) {
        state.rendezVous[index] = action.payload;
      }
    },
    
    removeRendezVous: (state, action: PayloadAction<string>) => {
      state.rendezVous = state.rendezVous.filter(rdv => rdv._id !== action.payload);
    },
    
    setRdvSelectionne: (state, action: PayloadAction<RendezVous | null>) => {
      state.rdvSelectionne = action.payload;
    },
    
    setTypesRdv: (state, action: PayloadAction<TypeRendezVous[]>) => {
      state.typesRdv = action.payload;
    },
    
    addTypeRdv: (state, action: PayloadAction<TypeRendezVous>) => {
      (state.typesRdv as any).push(action.payload);
    },
    
    updateTypeRdv: (state, action: PayloadAction<TypeRendezVous>) => {
      const index = (state.typesRdv as any).findIndex((type: any) => type._id === action.payload._id);
      if (index !== -1) {
        (state.typesRdv as any)[index] = action.payload;
      }
    },
    
    removeTypeRdv: (state, action: PayloadAction<string>) => {
      state.typesRdv = (state.typesRdv as any).filter((type: any) => type._id !== action.payload) as any;
    },
    
    setCreneauxDisponibles: (state, action: PayloadAction<Creneau[]>) => {
      state.creneauxDisponibles = action.payload as any;
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // getMesRendezVous
    builder
      .addCase(getMesRendezVous.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMesRendezVous.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mesRendezVous = action.payload as any || [];
        state.error = null;
      })
      .addCase(getMesRendezVous.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // annulerRendezVous
      .addCase(annulerRendezVous.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(annulerRendezVous.fulfilled, (state, action) => {
        state.isLoading = false;
        // Mettre à jour le rendez-vous dans les deux listes
        const updatedRdv = action.payload;
        
        if (updatedRdv) {
          // Mettre à jour dans mesRendezVous
          const indexMes = (state.mesRendezVous as any).findIndex((rdv: any) => rdv._id === updatedRdv._id);
          if (indexMes !== -1) {
            (state.mesRendezVous as any)[indexMes] = updatedRdv;
          }
          
          // Mettre à jour dans rendezVous (pour les admins)
          const indexAll = (state.rendezVous as any).findIndex((rdv: any) => rdv._id === updatedRdv._id);
          if (indexAll !== -1) {
            (state.rendezVous as any)[indexAll] = updatedRdv;
          }
        }
        
        state.error = null;
      })
      .addCase(annulerRendezVous.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setError,
  setRendezVous,
  addRendezVous,
  updateRendezVous,
  removeRendezVous,
  setRdvSelectionne,
  setTypesRdv,
  addTypeRdv,
  updateTypeRdv,
  removeTypeRdv,
  setCreneauxDisponibles,
  clearError,
} = rdvSlice.actions;

export default rdvSlice.reducer;
