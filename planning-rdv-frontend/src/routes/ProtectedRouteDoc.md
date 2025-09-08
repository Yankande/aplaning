import ProtectedRoute from '../components/ProtectedRoute';

// ...existing imports...

// Ajoutez ce composant pour protéger les routes génériques
// Exemple d'utilisation :
// <Route path="/mon-espace" element={<ProtectedRoute requiredRole="CLIENT" />}>...</Route>

// Vous pouvez remplacer les composants OperatorProtectedRoute, ClientProtectedRoute, AdminProtectedRoute
// par ProtectedRoute pour centraliser la logique de protection.

// Pour une migration complète, il faudrait remplacer dans AppRoutes :
// <Route path="/client/*" element={<ProtectedRoute requiredRole="CLIENT"><ClientLayout /></ProtectedRoute>}>
// ...
// <Route path="/operateur/*" element={<ProtectedRoute requiredRole="OPERATEUR"><OperatorLayout /></ProtectedRoute>}>
// ...
// <Route path="/admin/*" element={<ProtectedRoute requiredRole="ADMIN"><AdminLayout /></ProtectedRoute>}>
// ...

// Vous pouvez aussi utiliser <ProtectedRoute /> sans requiredRole pour protéger une route pour tout utilisateur connecté.
