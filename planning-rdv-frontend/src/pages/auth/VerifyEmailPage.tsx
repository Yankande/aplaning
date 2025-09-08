import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import axios from 'axios';
import getConfig from '@/config/environment';

const API_URL = getConfig.API_URL;

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      setLoading(true);
      setError('');
      setSuccess(false);
      try {
        await axios.post(`${API_URL}/auth/verify-email/${token}`);
        setSuccess(true);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Erreur lors de la vérification.');
      } finally {
        setLoading(false);
      }
    };
    if (token) verify();
    else {
      setError('Token de vérification manquant.');
      setLoading(false);
    }
  }, [token]);

  return (
    <div className="min-h-screen w-full h-full flex items-center justify-center bg-gray-50">
      <Card className="w-full md:max-w-md shadow-lg m-0 p-0 border-none">
        <CardHeader>
          <CardTitle>Vérification de l'email</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-blue-600 text-center py-4">Vérification en cours...</div>
          ) : success ? (
            <div className="flex flex-col items-center py-4">
              <div className="text-green-600 text-center mb-4">Votre email a été vérifié !<br/>Vous pouvez maintenant vous connecter.</div>
              <Button className="w-full" onClick={() => navigate('/login')}>Aller à la connexion</Button>
            </div>
          ) : (
            <div className="text-red-600 text-center py-4">{error}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
