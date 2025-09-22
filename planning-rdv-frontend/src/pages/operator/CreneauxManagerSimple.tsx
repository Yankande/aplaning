import React, { useEffect } from 'react';

/**
 * @deprecated Ce composant est déprécié. Veuillez utiliser PlagesCreneauxPage à la place.
 */
const CreneauxManagerSimple: React.FC = () => {
  // Afficher un message d'avertissement après le montage du composant
  useEffect(() => {
    //console.warn("Le composant CreneauxManagerSimple est déprécié. Utilisez PlagesCreneauxPage à la place.");
  }, []);
  return (
    <div style={{ padding: '20px' }}>
      <h1>Gestion des Créneaux</h1>
      <p>Interface de gestion des créneaux de rendez-vous</p>
      
      {/* Informations sur les créneaux */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '20px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb',
        marginTop: '20px'
      }}>
        <h2 style={{ marginBottom: '15px' }}>Créneaux Disponibles</h2>
        
        {/* Liste des créneaux */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { jour: 'Lundi', horaires: '09:00 - 17:00', disponible: true },
            { jour: 'Mardi', horaires: '09:00 - 17:00', disponible: true },
            { jour: 'Mercredi', horaires: '09:00 - 12:00', disponible: true },
            { jour: 'Jeudi', horaires: '09:00 - 17:00', disponible: false },
            { jour: 'Vendredi', horaires: '09:00 - 16:00', disponible: true }
          ].map((creneau, index) => (
            <div key={index} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px',
              backgroundColor: '#f9fafb',
              borderRadius: '6px',
              border: '1px solid #e5e7eb'
            }}>
              <div>
                <strong>{creneau.jour}</strong> - {creneau.horaires}
              </div>
              <span style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '500',
                backgroundColor: creneau.disponible ? '#dcfce7' : '#fecaca',
                color: creneau.disponible ? '#166534' : '#dc2626'
              }}>
                {creneau.disponible ? 'Disponible' : 'Indisponible'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ marginTop: '20px' }}>
        <h2 style={{ marginBottom: '15px' }}>Actions</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button style={{
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            ➕ Ajouter Créneau
          </button>
          <button style={{
            backgroundColor: '#059669',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            📝 Modifier Planning
          </button>
          <button style={{
            backgroundColor: '#7c3aed',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            📋 Exporter Planning
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <div style={{ marginTop: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Statistiques</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '15px' 
        }}>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '15px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
            textAlign: 'center'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Total Créneaux</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#2563eb' }}>45</p>
          </div>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '15px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
            textAlign: 'center'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Disponibles</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#059669' }}>32</p>
          </div>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '15px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
            textAlign: 'center'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Réservés</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#f59e0b' }}>13</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreneauxManagerSimple;
