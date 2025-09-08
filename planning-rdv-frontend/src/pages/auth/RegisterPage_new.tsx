import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth.service';

export default function RegisterPage_new() {
	const [email, setEmail] = useState('');
	const [nom, setNom] = useState('');
	const [prenom, setPrenom] = useState('');
	const [telephone, setTelephone] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [success, setSuccess] = useState(false);
	const navigate = useNavigate();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError('');
		setSuccess(false);
			try {
				await authService.register({ email, password, nom, prenom, telephone, role: 'OPERATEUR' });
				setSuccess(true);
				setTimeout(() => navigate('/login'), 4000);
			} catch (err: any) {
				setError(err?.message || "Une erreur est survenue. Veuillez réessayer.");
			} finally {
				setLoading(false);
			}
	};

	return (
		<div className="min-h-screen w-full h-full flex items-center justify-center bg-gray-50">
			<Card className="w-full md:max-w-md shadow-lg m-0 p-0 border-none">
				<CardHeader>
					<CardTitle>Créer un compte</CardTitle>
				</CardHeader>
				<CardContent>
					{success ? (
						<div className="flex flex-col items-center py-4">
							<div className="text-green-600 text-center mb-4">Votre compte a été créé !<br/>Vérifiez votre email pour activer votre compte.</div>
							<Button className="w-full" onClick={() => navigate('/login')}>Aller à la connexion</Button>
						</div>
					) : (
						<form onSubmit={handleSubmit} className="space-y-4">
							<Input
								type="email"
								placeholder="Email"
								value={email}
								onChange={e => setEmail(e.target.value)}
								required
								disabled={loading}
							/>
							<Input
								type="text"
								placeholder="Nom"
								value={nom}
								onChange={e => setNom(e.target.value)}
								required
								disabled={loading}
							/>
							<Input
								type="text"
								placeholder="Prénom"
								value={prenom}
								onChange={e => setPrenom(e.target.value)}
								required
								disabled={loading}
							/>
							<Input
								type="text"
								placeholder="Téléphone"
								value={telephone}
								onChange={e => setTelephone(e.target.value)}
								required
								disabled={loading}
							/>
							<Input
								type="password"
								placeholder="Mot de passe"
								value={password}
								onChange={e => setPassword(e.target.value)}
								required
								disabled={loading}
							/>
							{error && <div className="text-red-500 text-sm">{error}</div>}
							<Button type="submit" className="w-full" disabled={loading}>
								{loading ? 'Création...' : 'Créer mon compte'}
							</Button>
						</form>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
