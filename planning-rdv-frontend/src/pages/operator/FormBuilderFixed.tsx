import React, { useState, useEffect } from 'react';

const FormBuilderFixed: React.FC = () => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState('templates');

  useEffect(() => {
    // Templates d'exemple
    const exampleTemplates = [
      {
        id: '1',
        nom: 'Demande de passeport',
        description: 'Formulaire pour les demandes de passeport',
        typeRdv: 'passeport',
        statut: 'actif',
        dateCreation: new Date(),
        dateModification: new Date(),
        fields: [
          { id: 'nom', type: 'text', label: 'Nom de famille', required: true },
          { id: 'prenom', type: 'text', label: 'Prénom', required: true },
          { id: 'email', type: 'email', label: 'Adresse e-mail', required: true },
        ]
      },
      {
        id: '2',
        nom: 'Visa touristique',
        description: 'Formulaire pour les demandes de visa touristique',
        typeRdv: 'visa',
        statut: 'brouillon',
        dateCreation: new Date(),
        dateModification: new Date(),
        fields: [
          { id: 'nom', type: 'text', label: 'Nom complet', required: true },
          { id: 'passeport', type: 'text', label: 'Numéro de passeport', required: true },
        ]
      }
    ];
    setTemplates(exampleTemplates);
  }, []);

  const createNewTemplate = () => {
    const newTemplate = {
      id: Date.now().toString(),
      nom: 'Nouveau formulaire',
      description: '',
      typeRdv: '',
      statut: 'brouillon',
      dateCreation: new Date(),
      dateModification: new Date(),
      fields: []
    };
    setTemplates([...templates, newTemplate]);
    setSelectedTemplate(newTemplate);
    setActiveTab('editor');
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 10px 0' }}>
            Créateur de formulaires
          </h1>
          <p style={{ color: '#6b7280', margin: '0' }}>
            Créez et gérez vos formulaires de prise de rendez-vous
          </p>
        </div>
        <button
          onClick={createNewTemplate}
          style={{
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          ➕ Nouveau formulaire
        </button>
      </div>

      {/* Navigation des onglets */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #e5e7eb' }}>
          {['templates', 'editor', 'preview'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 20px',
                border: 'none',
                backgroundColor: activeTab === tab ? '#2563eb' : 'transparent',
                color: activeTab === tab ? 'white' : '#6b7280',
                borderRadius: '6px 6px 0 0',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              {tab === 'templates' ? 'Mes formulaires' : 
               tab === 'editor' ? 'Éditeur' : 'Aperçu'}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'templates' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Mes formulaires</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '20px' 
          }}>
            {templates.map((template) => (
              <div
                key={template.id}
                style={{
                  backgroundColor: 'white',
                  padding: '20px',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  border: '1px solid #e5e7eb',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h3 style={{ margin: '0', fontSize: '1.1rem', fontWeight: '600' }}>
                    {template.nom}
                  </h3>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: template.statut === 'actif' ? '#dcfce7' : '#fef3c7',
                    color: template.statut === 'actif' ? '#166534' : '#92400e'
                  }}>
                    {template.statut}
                  </span>
                </div>
                <p style={{ color: '#6b7280', marginBottom: '15px', fontSize: '14px' }}>
                  {template.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                    {template.fields.length} champs
                  </span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => {
                        setSelectedTemplate(template);
                        setActiveTab('editor');
                      }}
                      style={{
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ✏️ Éditer
                    </button>
                    <button
                      onClick={() => {
                        setSelectedTemplate(template);
                        setActiveTab('preview');
                      }}
                      style={{
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      👁️ Voir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'editor' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Éditeur de formulaire</h2>
          {selectedTemplate ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 2fr', 
              gap: '30px' 
            }}>
              {/* Configuration */}
              <div style={{
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb',
                height: 'fit-content'
              }}>
                <h3 style={{ marginBottom: '15px' }}>⚙️ Configuration</h3>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', fontWeight: '500', marginBottom: '5px' }}>
                    Nom du formulaire
                  </label>
                  <input
                    type="text"
                    value={selectedTemplate.nom}
                    onChange={(e) => setSelectedTemplate({
                      ...selectedTemplate,
                      nom: e.target.value
                    })}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', fontWeight: '500', marginBottom: '5px' }}>
                    Description
                  </label>
                  <textarea
                    value={selectedTemplate.description}
                    onChange={(e) => setSelectedTemplate({
                      ...selectedTemplate,
                      description: e.target.value
                    })}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                
                <h4 style={{ marginBottom: '10px' }}>Ajouter un champ</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[
                    { type: 'text', label: '📝 Texte' },
                    { type: 'email', label: '📧 E-mail' },
                    { type: 'phone', label: '📞 Téléphone' },
                    { type: 'date', label: '📅 Date' }
                  ].map(({ type, label }) => (
                    <button
                      key={type}
                      onClick={() => {
                        const newField = {
                          id: Date.now().toString(),
                          type,
                          label: `Nouveau champ ${type}`,
                          required: false
                        };
                        setSelectedTemplate({
                          ...selectedTemplate,
                          fields: [...selectedTemplate.fields, newField]
                        });
                      }}
                      style={{
                        backgroundColor: '#f9fafb',
                        border: '1px solid #d1d5db',
                        padding: '8px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Structure du formulaire */}
              <div style={{
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{ marginBottom: '15px' }}>Structure du formulaire</h3>
                <div style={{
                  minHeight: '400px',
                  padding: '15px',
                  border: '2px dashed #d1d5db',
                  borderRadius: '6px'
                }}>
                  {selectedTemplate.fields.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#9ca3af', paddingTop: '50px' }}>
                      <p>Ajoutez des champs pour construire votre formulaire</p>
                    </div>
                  ) : (
                    selectedTemplate.fields.map((field: any, index: number) => (
                      <div
                        key={field.id}
                        style={{
                          backgroundColor: '#f9fafb',
                          padding: '10px',
                          marginBottom: '10px',
                          borderRadius: '4px',
                          border: '1px solid #e5e7eb'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: '500' }}>{field.label}</span>
                          <button
                            onClick={() => {
                              setSelectedTemplate({
                                ...selectedTemplate,
                                fields: selectedTemplate.fields.filter((_: any, i: number) => i !== index)
                              });
                            }}
                            style={{
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: 'none',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                          Type: {field.type}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: '#9ca3af' }}>
              <p>Sélectionnez un formulaire pour l'éditer</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'preview' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Aperçu du formulaire</h2>
          {selectedTemplate ? (
            <div style={{
              backgroundColor: 'white',
              padding: '30px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              border: '1px solid #e5e7eb',
              maxWidth: '600px'
            }}>
              <h3 style={{ marginBottom: '10px' }}>{selectedTemplate.nom}</h3>
              <p style={{ color: '#6b7280', marginBottom: '30px' }}>{selectedTemplate.description}</p>
              
              <form>
                {selectedTemplate.fields.map((field: any) => (
                  <div key={field.id} style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '5px' }}>
                      {field.label}
                      {field.required && <span style={{ color: '#dc2626' }}> *</span>}
                    </label>
                    <input
                      type={field.type}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px'
                      }}
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    width: '100%'
                  }}
                >
                  Valider le formulaire
                </button>
              </form>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: '#9ca3af' }}>
              <p>Sélectionnez un formulaire pour voir l'aperçu</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FormBuilderFixed;
