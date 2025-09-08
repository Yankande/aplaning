import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { FormulaireState, FormulaireConfig } from '../../types';

const initialState: FormulaireState = {
  formulaires: [],
  currentFormulaire: null,
  formulaireActuel: null,
  isLoading: false,
  isEditing: false,
  error: null,
};

const formulaireSlice = createSlice({
  name: 'formulaire',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    setFormulaires: (state, action: PayloadAction<FormulaireConfig[]>) => {
      state.formulaires = action.payload;
    },
    
    addFormulaire: (state, action: PayloadAction<FormulaireConfig>) => {
      state.formulaires.push(action.payload);
    },
    
    updateFormulaire: (state, action: PayloadAction<FormulaireConfig>) => {
      const index = state.formulaires.findIndex(form => form.id === action.payload.id);
      if (index !== -1) {
        state.formulaires[index] = action.payload;
      }
    },
    
    removeFormulaire: (state, action: PayloadAction<string>) => {
      state.formulaires = state.formulaires.filter(form => form.id !== action.payload);
    },
    
    setFormulaireActuel: (state, action: PayloadAction<FormulaireConfig | null>) => {
      state.formulaireActuel = action.payload;
      state.currentFormulaire = action.payload; // Synchronisation
    },
    
    setIsEditing: (state, action: PayloadAction<boolean>) => {
      state.isEditing = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    resetFormulaire: (state) => {
      state.formulaireActuel = null;
      state.isEditing = false;
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setFormulaires,
  addFormulaire,
  updateFormulaire,
  removeFormulaire,
  setFormulaireActuel,
  setIsEditing,
  clearError,
  resetFormulaire,
} = formulaireSlice.actions;

export default formulaireSlice.reducer;
