export interface ChampFormulaire {
  nom: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'select' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'number';
  label: string;
  obligatoire: boolean;
  options?: string[];
  placeholder?: string;
}

export interface FormulaireDynamique {
  _id: string;
  nom: string;
  description?: string;
  operateurId: string;
  typeRdvIds: string[];
  champs: ChampFormulaire[];
  actif: boolean;
  dateCreation: string;
  dateModification: string;
}

// Interface pour les formulaires dans le frontend
export interface FormTemplate {
  id: string;
  titre: string;
  description: string;
  typeRdv: string;
  statut: 'brouillon' | 'actif';
  etapes: {
    id: string;
    titre: string;
    description: string;
    fields: FormField[];
  }[];
  dateCreation: Date;
  dateModification: Date;
}

export interface FormField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

// Fonctions pour convertir entre les deux formats
export const mapBackendFormToFrontend = (backendForm: FormulaireDynamique): FormTemplate => {
  return {
    id: backendForm._id,
    titre: backendForm.nom,
    description: backendForm.description || '',
    typeRdv: backendForm.typeRdvIds[0] || '',
    statut: backendForm.actif ? 'actif' : 'brouillon',
    dateCreation: new Date(backendForm.dateCreation),
    dateModification: new Date(backendForm.dateModification),
    etapes: [
      {
        id: 'etape-1',
        titre: 'Informations',
        description: 'Champs du formulaire',
        fields: backendForm.champs.map(champ => ({
          id: champ.nom,
          type: champ.type,
          label: champ.label,
          required: champ.obligatoire,
          options: champ.options,
          placeholder: champ.placeholder
        }))
      }
    ]
  };
};

export const mapFrontendFormToBackend = (frontendForm: FormTemplate): Partial<FormulaireDynamique> => {
  // Combine all fields from all steps
  const allFields = frontendForm.etapes.flatMap(etape => 
    etape.fields.map(field => ({
      nom: field.id,
      type: field.type,
      label: field.label,
      obligatoire: field.required,
      options: field.options,
      placeholder: field.placeholder
    }))
  );

  return {
    nom: frontendForm.titre,
    description: frontendForm.description,
    typeRdvIds: [frontendForm.typeRdv].filter(Boolean),
    champs: allFields,
    actif: frontendForm.statut === 'actif'
  };
};
