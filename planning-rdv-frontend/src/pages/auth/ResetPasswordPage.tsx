
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth.service';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, Eye, EyeOff, KeyRound } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const validatePassword = () => {
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return false;
    }
    
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    
    if (!validatePassword()) {
      return;
    }
    
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 4000);
    } catch (err: any) {
      setError(err?.message || "Une erreur est survenue. Veuillez réessayer.");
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
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <KeyRound className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold">Réinitialiser le mot de passe</CardTitle>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Créez un nouveau mot de passe sécurisé
          </p>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          {success ? (
            <div className="flex flex-col items-center py-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4 text-center">
                <p className="text-green-600 text-sm sm:text-base font-medium">
                  Votre mot de passe a été réinitialisé avec succès !
                </p>
                <p className="text-green-600 text-xs sm:text-sm mt-2">
                  Vous allez être redirigé vers la page de connexion dans quelques secondes.
                </p>
              </div>
              <Button 
                className="w-full h-10 sm:h-11 text-sm sm:text-base" 
                onClick={() => navigate('/login')}
              >
                Aller à la connexion
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!token && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4 text-center">
                  <p className="text-yellow-700 text-sm">
                    Lien de réinitialisation invalide ou expiré.
                  </p>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3 text-center">
                  <p className="text-red-600 text-xs sm:text-sm">{error}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm sm:text-base font-medium">Nouveau mot de passe</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Nouveau mot de passe"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    disabled={loading || !token}
                    className="h-10 sm:h-11 text-sm sm:text-base pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500">Le mot de passe doit contenir au moins 6 caractères</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm sm:text-base font-medium">Confirmer le mot de passe</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirmez votre mot de passe"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading || !token}
                  className="h-10 sm:h-11 text-sm sm:text-base"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-11 sm:h-12 text-sm sm:text-base font-medium mt-4" 
                disabled={loading || !password || !confirmPassword || !token}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Réinitialisation...
                  </>
                ) : (
                  'Réinitialiser le mot de passe'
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
