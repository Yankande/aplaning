import mongoose, { Document, Schema } from 'mongoose';

export interface IChampFormulaire {
  nom: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'checkbox';
  label: string;
  obligatoire: boolean;
  options?: string[];
  placeholder?: string;
}

export interface IFormulaireDynamique extends Document {
  nom: string;
  description?: string;
  operateurId: string;
  typeRdvIds: string[];
  champs: IChampFormulaire[];
  actif: boolean;
  dateCreation: Date;
  dateModification: Date;
}

const ChampFormulaireSchema = new Schema<IChampFormulaire>({
  nom: { type: String, required: true },
  type: { 
    type: String, 
    required: true,
    enum: ['text', 'email', 'tel', 'date', 'select', 'textarea', 'checkbox']
  },
  label: { type: String, required: true },
  obligatoire: { type: Boolean, default: false },
  options: [{ type: String }],
  placeholder: { type: String }
});

const FormulaireDynamiqueSchema = new Schema<IFormulaireDynamique>({
  nom: { type: String, required: true },
  description: { type: String },
  operateurId: { type: String, required: true },
  typeRdvIds: [{ type: String, required: true }],
  champs: [ChampFormulaireSchema],
  actif: { type: Boolean, default: true },
  dateCreation: { type: Date, default: Date.now },
  dateModification: { type: Date, default: Date.now }
});

const FormulaireDynamique = mongoose.model<IFormulaireDynamique>('FormulaireDynamique', FormulaireDynamiqueSchema);

export default FormulaireDynamique;
