import React from 'react';

const ClientsManagerSimple: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Gestion des Clients</h1>
      <p>Interface de gestion de la base clients</p>
      
      {/* Barre de recherche */}
      <div style={{ marginTop: '20px', marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Rechercher un client..." 
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '10px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            fontSize: '16px'
          }}
        />
      </div>

      {/* Stats clients */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '15px',
        marginBottom: '30px'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '15px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Total Clients</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#2563eb' }}>247</p>
        </div>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '15px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Nouveaux (30j)</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#059669' }}>23</p>
        </div>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '15px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>Actifs</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0', color: '#7c3aed' }}>189</p>
        </div>
      </div>

      {/* Liste des clients */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ 
          padding: '15px', 
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: '0' }}>Liste des Clients</h2>
          <button style={{
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            ➕ Nouveau Client
          </button>
        </div>

        {/* En-têtes du tableau */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr 1fr auto',
          gap: '15px',
          padding: '15px',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb',
          fontWeight: '500',
          fontSize: '14px',
          color: '#374151'
        }}>
          <div>Nom</div>
          <div>Email</div>
          <div>Téléphone</div>
          <div>Dernier RDV</div>
          <div>Actions</div>
        </div>

        {/* Lignes du tableau */}
        {[
          { nom: 'Marie Dupont', email: 'marie.dupont@email.com', tel: '06.12.34.56.78', dernierRdv: '15/01/2025' },
          { nom: 'Jean Martin', email: 'jean.martin@email.com', tel: '06.98.76.54.32', dernierRdv: '12/01/2025' },
          { nom: 'Sophie Leblanc', email: 'sophie.leblanc@email.com', tel: '06.55.44.33.22', dernierRdv: '10/01/2025' },
          { nom: 'Pierre Dubois', email: 'pierre.dubois@email.com', tel: '06.11.22.33.44', dernierRdv: '08/01/2025' },
          { nom: 'Anne Moreau', email: 'anne.moreau@email.com', tel: '06.77.88.99.00', dernierRdv: '05/01/2025' }
        ].map((client, index) => (
          <div key={index} style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr auto',
            gap: '15px',
            padding: '15px',
            borderBottom: index < 4 ? '1px solid #e5e7eb' : 'none',
            alignItems: 'center'
          }}>
            <div style={{ fontWeight: '500' }}>{client.nom}</div>
            <div style={{ color: '#6b7280' }}>{client.email}</div>
            <div style={{ color: '#6b7280' }}>{client.tel}</div>
            <div style={{ color: '#6b7280' }}>{client.dernierRdv}</div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button style={{
                backgroundColor: '#f3f4f6',
                border: '1px solid #d1d5db',
                padding: '5px 10px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}>
                👁️
              </button>
              <button style={{
                backgroundColor: '#f3f4f6',
                border: '1px solid #d1d5db',
                padding: '5px 10px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}>
                ✏️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Actions en bas */}
      <div style={{ marginTop: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button style={{
            backgroundColor: '#059669',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            📊 Exporter Liste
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
            📧 Envoyer Newsletter
          </button>
          <button style={{
            backgroundColor: '#f59e0b',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}>
            📁 Import CSV
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientsManagerSimple;
