// import fetch from 'node-fetch';
// import { describe, it } from 'node:test';

// describe('Flux de réservation complet', () => {
//   let token: string;
//   let typeRdvId: string;
//   let creneauId: string;
//   let rdvId: string;
//   let loginUserId: string;
//   const baseUrl = 'http://localhost:5000/api';

//   const operateur = {
//     email: 'operateur.test@example.com',
//     motDePasse: 'password123'
//   };

//   let clientId: string;

//   it('Authentifie l\'opérateur', async () => {
//     const res = await fetch(`${baseUrl}/auth/login`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(operateur)
//     });
//     const data = await res.json();
//     console.log('Login response:', data);
//     expect(data.success).toBe(true);
//     token = data.data.token;
//     loginUserId = data.data.user._id;

//     // Récupère un client associé à l'opérateur
//     const userRes = await fetch(`${baseUrl}/operateur/clients`, {
//       headers: { 'Authorization': `Bearer ${token}` }
//     });
//     const userData = await userRes.json();
//     console.log('Clients response:', userData);
//     // Prend le premier client associé
//     clientId = userData.data?.[0]?._id;
//     expect(clientId).toBeDefined();
//   });

//   it('Crée un type de rendez-vous', async () => {
//     const res = await fetch(`${baseUrl}/operateur/types-rdv`, {
//       method: 'POST',
//       headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
//       body: JSON.stringify({ nom: 'Test Jest', duree: 30, description: 'Type Jest', operateur: loginUserId })
//     });
//     const data = await res.json();
//     console.log('Type RDV response:', data);
//     expect(data.success).toBe(true);
//     typeRdvId = data.data._id;
//   });

//   it('Crée un créneau disponible', async () => {
//     const now = new Date(Date.now() + 3600 * 1000);
//     const date = now.toISOString().split('T')[0];
//     const heureDebut = now.toTimeString().slice(0,5); // HH:mm
//     const heureFin = new Date(now.getTime() + 30*60000).toTimeString().slice(0,5); // HH:mm + 30min
//     const res = await fetch(`${baseUrl}/operateur/creneaux`, {
//       method: 'POST',
//       headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         creneaux: [{ typeRdvId, date, heureDebut, heureFin }]
//       })
//     });
//     const data = await res.json();
//     console.log('Creneau response:', data);
//     expect(data.success).toBe(true);
//     creneauId = data.data[0]._id;
//   });

//   it('Réserve le créneau', async () => {
//     // Utilise le même horaire que le créneau créé
//     const now = new Date(Date.now() + 3600 * 1000);
//     const dateHeure = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()).toISOString();
//     const res = await fetch(`${baseUrl}/rdv`, {
//       method: 'POST',
//       headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
//       body: JSON.stringify({ client: clientId, typeRendezVous: typeRdvId, dateHeure, duree: 30 })
//     });
//     const data = await res.json();
//     console.log('Reservation response:', data);
//     expect(data.success).toBe(true);
//     rdvId = data.data._id;
//   });

//   it('Vérifie que le créneau n\'est plus disponible', async () => {
//     const res = await fetch(`${baseUrl}/operateur/creneaux/all?typeRdvId=${typeRdvId}`, {
//       headers: { 'Authorization': `Bearer ${token}` }
//     });
//     const data = await res.json();
//     console.log('Creneaux all response:', data);
//     const reserved = data.data?.find((c: any) => c._id === creneauId);
//     expect(reserved?.statut).toBe('RESERVE');
//   });

//   it('Vérifie que le rendez-vous est créé', async () => {
//     const res = await fetch(`${baseUrl}/rdv/${rdvId}`);
//     const data = await res.json();
//     expect(data.success).toBe(true);
//     expect(data.data._id).toBe(rdvId);
//   });
// });

