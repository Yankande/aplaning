import React from 'react';

const OperatorDashboardSimple: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Tableau de Bord Opérateur</h1>
      <p>Bienvenue dans votre espace opérateur</p>
      
      {/* Stats rapides */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px', 
        marginTop: '20px' 
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>📅 RDV Aujourd'hui</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0', color: '#2563eb' }}>12</p>
          <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' }}>+3 depuis hier</p>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>👥 Nouveaux Clients</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0', color: '#059669' }}>8</p>
          <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' }}>Cette semaine</p>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>⏰ En Attente</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0', color: '#f59e0b' }}>5</p>
          <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' }}>À confirmer</p>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>📊 Taux de Présence</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0', color: '#8b5cf6' }}>94%</p>
          <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' }}>Ce mois</p>
        </div>
      </div>

      {/* Actions rapides */}
      <div style={{ marginTop: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Actions Rapides</h2>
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
            📅 Nouveau RDV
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
            👥 Gérer Clients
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
            📋 Formulaires
          </button>
          <button style={{
            backgroundColor: '#dc2626',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            ⚙️ Configuration
          </button>
        </div>
      </div>

      {/* Prochains RDV */}
      <div style={{ marginTop: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Prochains Rendez-vous</h2>
        <div style={{ 
          backgroundColor: 'white', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          {[
            { time: '09:00', client: 'Marie Dupont', type: 'Consultation', status: 'Confirmé' },
            { time: '10:30', client: 'Jean Martin', type: 'Suivi', status: 'En attente' },
            { time: '14:00', client: 'Sophie Leblanc', type: 'Première visite', status: 'Confirmé' },
            { time: '15:30', client: 'Pierre Dubois', type: 'Consultation', status: 'Confirmé' }
          ].map((rdv, index) => (
            <div key={index} style={{ 
              padding: '15px', 
              borderBottom: index < 3 ? '1px solid #e5e7eb' : 'none',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ margin: '0', fontWeight: '500' }}>{rdv.time} - {rdv.client}</p>
                <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '14px' }}>{rdv.type}</p>
              </div>
              <span style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '500',
                backgroundColor: rdv.status === 'Confirmé' ? '#dcfce7' : '#fef3c7',
                color: rdv.status === 'Confirmé' ? '#166534' : '#92400e'
              }}>
                {rdv.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OperatorDashboardSimple;
