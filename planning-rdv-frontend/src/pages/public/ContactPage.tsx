import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';

const ContactPage: React.FC = () => (
  <div className="min-h-screen bg-white py-12 px-4 flex items-center justify-center">
    <div className="max-w-lg w-full mx-auto bg-blue-50 rounded-xl shadow p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4 text-center">Contactez-nous</h1>
      <p className="text-gray-700 mb-6 text-center">Une question ? Un besoin spécifique ? Notre équipe vous répond rapidement.</p>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Mail className="h-6 w-6 text-blue-600" />
          <span className="text-gray-800">contact@aplanning.eu</span>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="h-6 w-6 text-blue-600" />
          <span className="text-gray-800">+32 2 123 45 67</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="h-6 w-6 text-blue-600" />
          <span className="text-gray-800">Rue de la Planification 10, 1000 Bruxelles, Belgique</span>
        </div>
      </div>
      <form className="mt-8 space-y-4">
        <input type="text" placeholder="Votre nom" className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500" required />
        <input type="email" placeholder="Votre email" className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500" required />
        <textarea placeholder="Votre message" className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500" rows={4} required />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition">Envoyer</button>
      </form>
    </div>
  </div>
);

export default ContactPage;
