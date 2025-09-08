import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth.service';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Redirection automatique après envoi
  useEffect(() => {
    if (sent) {
      const timer = setTimeout(() => {
        navigate('/login');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [sent, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err: any) {
      // Affiche le message du backend ou un message générique
      setError(err?.message || "Une erreur est survenue. Veuillez réessayer ou contacter le support.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-6 sm:p-6">
      <Card className="w-full max-w-[95%] md:max-w-md shadow-lg border-none">
        <CardHeader className="text-center p-4 sm:p-6">
          <div className="flex justify-center mb-2">
            <button
              onClick={() => navigate('/login')}
              className="text-blue-600 hover:text-blue-800 flex items-center text-xs sm:text-sm absolute left-4 top-4"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Retour
            </button>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold mt-4">Mot de passe oublié</CardTitle>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Entrez votre adresse email pour recevoir un lien de réinitialisation
          </p>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          {sent ? (
            <div className="flex flex-col items-center py-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4 text-center">
                <p className="text-green-600 text-sm sm:text-base">
                  Un email de réinitialisation a été envoyé à votre adresse email.
                </p>
                <p className="text-green-600 text-xs sm:text-sm mt-2">
                  Vous serez redirigé vers la page de connexion dans quelques secondes.
                </p>
              </div>
              <Button 
                className="w-full h-10 sm:h-11 text-sm sm:text-base" 
                onClick={() => navigate('/login')}
              >
                Retour à la connexion
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm sm:text-base font-medium">Adresse email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="h-10 sm:h-11 text-sm sm:text-base"
                />
                {error && <div className="text-red-500 text-xs sm:text-sm">{error}</div>}
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-11 sm:h-12 text-sm sm:text-base font-medium mt-4" 
                disabled={loading || !email}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  'Envoyer le lien de réinitialisation'
                )}
              </Button>
              
              <div className="text-center mt-4">
                <Link 
                  to="/login" 
                  className="text-xs sm:text-sm text-blue-600 hover:text-blue-800"
                >
                  Retour à la page de connexion
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
