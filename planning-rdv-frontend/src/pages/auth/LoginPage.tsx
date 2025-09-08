import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks/redux';
import { login } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Eye, EyeOff, Loader2 } from 'lucide-react';
import ErrorMessage from '@/components/ErrorMessage';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated, user } = useAppSelector((state) => state.auth);

  // Redirection si déjà authentifié
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'OPERATEUR') {
        navigate('/operateur/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    }
    // Sinon, rester sur la page login
  }, [isAuthenticated, user, navigate]);

  const validateForm = () => {
    const errors: { email?: string; password?: string } = {};

    if (!email) {
      errors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Email invalide';
    }

    if (!password) {
      errors.password = 'Mot de passe requis';
    } else if (password.length < 6) {
      errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const result = await dispatch(login({ email, password })).unwrap();
      
      // Rediriger selon le rôle de l'utilisateur
      if (result.user.role === 'ADMIN') {
        navigate('/admin');
      } else if (result.user.role === 'OPERATEUR') {
        navigate('/operateur/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (error) {
      // L'erreur est gérée par Redux
      console.error('Erreur de connexion:', error);
    }
  };

  return (
    <div className="min-h-screen w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-6 sm:p-6">
      <Card className="w-full max-w-[95%] md:max-w-md shadow-lg border-none">
        <CardHeader className="text-center p-4 sm:p-6">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold">Connexion</CardTitle>
          <p className="text-sm sm:text-base text-gray-600">Connectez-vous à votre compte</p>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <ErrorMessage message={error} />

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm sm:text-base font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className={`h-10 sm:h-11 text-sm sm:text-base ${formErrors.email ? 'border-red-500' : ''}`}
              />
              {formErrors.email && (
                <p className="text-red-500 text-xs sm:text-sm">{formErrors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm sm:text-base font-medium">Mot de passe</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  className={`h-10 sm:h-11 text-sm sm:text-base ${formErrors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formErrors.password && (
                <p className="text-red-500 text-xs sm:text-sm">{formErrors.password}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center">
                <input
                  id="remember"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <Label htmlFor="remember" className="ml-2 text-xs sm:text-sm">
                  Se souvenir de moi
                </Label>
              </div>
              <Link 
                to="/forgot-password" 
                className="text-xs sm:text-sm text-blue-600 hover:text-blue-500"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 sm:h-12 text-sm sm:text-base mt-2 font-medium"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </Button>
          </form>

          <div className="flex flex-col mt-6 sm:mt-8">
            <p className="text-center text-xs sm:text-sm text-gray-600">
              Vous n'avez pas de compte ? {' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                Créer un compte
              </Link>
            </p>
          
            <div className="mt-4 text-center">
              <Link 
                to="/admin/login" 
                className="text-xs sm:text-sm text-gray-500 hover:text-gray-700"
              >
                Connexion administrateur
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;