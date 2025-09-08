import React from 'react';

const FormBuilderSimple: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Créateur de Formulaires</h1>
      <p>Page en cours de développement...</p>
      <div style={{ 
        backgroundColor: '#f3f4f6', 
        padding: '20px', 
        borderRadius: '8px', 
        marginTop: '20px' 
      }}>
        <h2>Fonctionnalités prévues :</h2>
        <ul>
          <li>Drag & Drop des champs</li>
          <li>Aperçu en temps réel</li>
          <li>Templates préconçus</li>
          <li>Validation des formulaires</li>
        </ul>
      </div>
    </div>
  );
};

export default FormBuilderSimple;
