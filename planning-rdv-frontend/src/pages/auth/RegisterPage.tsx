import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks/redux';
import { register } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {  Eye, EyeOff, Loader2, CheckCircle, Calendar } from 'lucide-react';
import ErrorMessage from '@/components/ErrorMessage';

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  nom: string;
  prenom: string;
  telephone: string;
}

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    nom: '',
    prenom: '',
    telephone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Partial<FormData>>({});
  const [acceptTerms, setAcceptTerms] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur pour ce champ
    if (formErrors[name as keyof FormData]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const validateForm = () => {
    const errors: Partial<FormData> = {};

    // Validation email
    if (!formData.email) {
      errors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email invalide';
    }

    // Validation nom
    if (!formData.nom.trim()) {
      errors.nom = 'Nom requis';
    } else if (formData.nom.trim().length < 2) {
      errors.nom = 'Le nom doit contenir au moins 2 caractères';
    }

    // Validation prénom
    if (!formData.prenom.trim()) {
      errors.prenom = 'Prénom requis';
    } else if (formData.prenom.trim().length < 2) {
      errors.prenom = 'Le prénom doit contenir au moins 2 caractères';
    }

    // Validation téléphone
    if (!formData.telephone.trim()) {
      errors.telephone = 'Téléphone requis';
    } else if (!/^[0-9+\-\s()]{8,}$/.test(formData.telephone)) {
      errors.telephone = 'Numéro de téléphone invalide';
    }

    // Validation mot de passe
    if (!formData.password) {
      errors.password = 'Mot de passe requis';
    } else if (formData.password.length < 8) {
      errors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre';
    }

    // Validation confirmation mot de passe
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Confirmation du mot de passe requise';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!acceptTerms) {
      alert('Vous devez accepter les conditions d\'utilisation');
      return;
    }

    try {
      await dispatch(register({
        email: formData.email,
        motDePasse: formData.password,
        nom: formData.nom,
        prenom: formData.prenom,
        telephone: formData.telephone
      })).unwrap();
      
      // Rediriger vers le tableau de bord client
      navigate('/dashboard');
    } catch (error) {
      // L'erreur est gérée par Redux
      console.error('Erreur d\'inscription:', error);
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z\d]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  return (
    <div className="min-h-screen w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
  <Card className="w-full max-w-md shadow-lg border-none">
        <CardHeader className="text-center pb-4 sm:pb-2">
          <div className="flex justify-center mb-3 sm:mb-2">
            <div className="w-12 h-12 sm:w-10 sm:h-10 bg-white-600 rounded-lg flex items-center justify-center">
              {/* ajoute le calendar icon de la plateforme */}
              <Calendar className="h-6 w-6 text-blue-600"/>
            </div>
          </div>
          <CardTitle className="text-xl sm:text-lg font-bold">Créer un compte</CardTitle>
          <p className="text-gray-600 text-sm mt-4">Rejoignez-nous pour gérer vos plannings</p>
        </CardHeader>
        <CardContent className="pt-8 pb-4 sm:pb-2 px-5 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-2">
            <ErrorMessage message={error} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="prenom">Prénom *</Label>
                <Input
                  id="prenom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleInputChange}
                  placeholder="Jean"
                  className={formErrors.prenom ? 'border-red-500' : ''}
                />
                {formErrors.prenom && (
                  <p className="text-red-500 text-sm">{formErrors.prenom}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="nom">Nom *</Label>
                <Input
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  placeholder="Dupont"
                  className={formErrors.nom ? 'border-red-500' : ''}
                />
                {formErrors.nom && (
                  <p className="text-red-500 text-sm">{formErrors.nom}</p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="jean.dupont@email.com"
                className={formErrors.email ? 'border-red-500' : ''}
              />
              {formErrors.email && (
                <p className="text-red-500 text-sm">{formErrors.email}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="telephone">Téléphone *</Label>
              <Input
                id="telephone"
                name="telephone"
                type="tel"
                value={formData.telephone}
                onChange={handleInputChange}
                placeholder="06 12 34 56 78"
                className={formErrors.telephone ? 'border-red-500' : ''}
              />
              {formErrors.telephone && (
                <p className="text-red-500 text-sm">{formErrors.telephone}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="password">Mot de passe *</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Votre mot de passe"
                  className={formErrors.password ? 'border-red-500' : ''}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              {formData.password && (
                <div className="space-y-1">
                  <div className="flex space-x-0.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-2 w-full rounded ${
                          level <= passwordStrength ? strengthColors[passwordStrength - 1] : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">
                    Force: {strengthLabels[passwordStrength - 1] || 'Très faible'}
                  </p>
                </div>
              )}
              
              {formErrors.password && (
                <p className="text-red-500 text-sm">{formErrors.password}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirmer le mot de passe *</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirmez votre mot de passe"
                  className={formErrors.confirmPassword ? 'border-red-500' : ''}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formData.confirmPassword && formData.password === formData.confirmPassword && (
                <div className="flex items-center text-green-600 text-sm">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Les mots de passe correspondent
                </div>
              )}
              {formErrors.confirmPassword && (
                <p className="text-red-500 text-sm">{formErrors.confirmPassword}</p>
              )}
            </div>

            <div className="flex items-start sm:items-center space-x-2">
              <input
                id="terms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1 sm:mt-0"
              />
              <Label htmlFor="terms" className="text-sm leading-tight">
                J'accepte les{' '}
                <Link to="/terms" className="text-blue-600 hover:text-blue-500">
                  conditions d'utilisation
                </Link>{' '}
                et la{' '}
                <Link to="/privacy" className="text-blue-600 hover:text-blue-500">
                  politique de confidentialité
                </Link>
              </Label>
            </div>

            <Button 
              type="submit" 
              className="w-full text-base py-3 sm:py-2 mt-3"
              disabled={isLoading || !acceptTerms}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 sm:h-4 sm:w-4 animate-spin" />
                  Création du compte...
                </>
              ) : (
                'Créer mon compte'
              )}
            </Button>
          </form>

          <div className="mt-4 sm:mt-2 text-center">
            <p className="text-sm sm:text-xs text-gray-600">
              Vous avez déjà un compte ?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                Se connecter
              </Link>
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <div className="w-full max-w-md mt-4 space-y-6">
       
        {/* Message incitatif */}
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">Rejoignez des milliers de professionnels qui optimisent déjà leur planning !</h3>
          <p className="text-sm text-gray-600">Simplifiez votre gestion de rendez-vous, réduisez les absences, et améliorez la satisfaction de vos clients.</p>
          <div className="pt-2">
            <div className="inline-flex items-center space-x-1">
              <div className="flex -space-x-2">
                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/women/21.jpg" alt="Utilisateur" />
                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/men/42.jpg" alt="Utilisateur" />
                <img className="w-8 h-8 rounded-full border-2 border-white" src="https://randomuser.me/api/portraits/women/56.jpg" alt="Utilisateur" />
              </div>
              <span className="text-sm text-gray-500">+800 utilisateurs actifs</span>
            </div>
          </div>
        </div>
      </div>
        </CardFooter>
      </Card>
       
       {/* Section sociale et CTA */}
      
    </div>
   

    
  );
};

export default RegisterPage;