import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../components/layouts/PublicLayout';
import AdminLayout from '../components/layouts/AdminLayout';
import OperatorLayout from '../components/layouts/OperatorLayout';
import ClientLayout from '../components/layouts/ClientLayout';
import MinimalLayout from '../components/layouts/MinimalLayout';

// Pages publiques
import HomePageNew from '../pages/public/HomePageNew';
import AboutPage from '../pages/public/AboutPage';
import PrendreRdvPage from '../pages/public/PrendreRdvPage';
import ReservationPage from '../pages/public/ReservationPage';
import OperatorClientHomePage from '../pages/public/OperatorClientHomePage';
import PriseRdvSharedLink from '../pages/public/PriseRdvSharedLink';
import ConfirmationRdvPage from '../pages/public/ConfirmationRdvPage';
import ComptesTestPage from '../pages/ComptesTestPage';
import ConnexionUrlsPage from '../pages/ConnexionUrlsPage';
import TestNotifications from '../pages/TestNotifications';
import TestApiPage from '../pages/TestApiPage';
import FeatureTestPage from '../pages/FeatureTestPage';
import ServicesPage from '../pages/public/ServicesPage';

// Pages opérateur
import OperatorDashboardHome from '../pages/operator/OperatorDashboardHome';
import FormBuilderNew from '../pages/operator/FormBuilderNew';
import PlanningOperateur from '../pages/operator/PlanningOperateur';
import PlagesCreneauxPage from '../pages/operator/PlagesCreneauxPage';
import ClientsManager from '../pages/operator/ClientsManager';
import ParametresOperateur from '../pages/operator/ParametresOperateur';
import TypesCreneauxManager from '../components/operator/TypesCreneauxManager';
import ConfigurationOperateur from '../pages/operator/ConfigurationOperateur';
import OperateurNotifications from '../pages/operator/OperateurNotifications';
import AbonnementOperateur from '../pages/operator/AbonnementOperateur';
import RdvClientsPage from '../pages/operator/rdv-clients';
import GestionRdvClientsPage from '../pages/operator/gestion-rdv-clients';
import RapportsOperateur from '../pages/operator/RapportsOperateur';
import LiensPartagePage from '../pages/operator/LiensPartagePage';
// OperatorProfile est redirigé vers ConfigurationOperateur

// Pages client
import ClientDashboard from '../pages/client/ClientDashboard';
import ReservationWorkflow from '../pages/client/ReservationWorkflow';
import MesRendezVous from '../pages/client/MesRendezVous';
import NouveauRdvPage from '../pages/client/NouveauRdvPage';
import ClientNotifications from '../pages/client/Notifications-corrected';
import ProfilPage from '../pages/client/ProfilPage';

// Pages d'authentification
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Protection des routes
import AdminProtectedRoute from '../components/auth/AdminProtectedRoute';
import ClientProtectedRoute from '../components/auth/ClientProtectedRoute';
import OperatorProtectedRoute from '../components/auth/OperatorProtectedRoute';

// Pages admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminHomePage from '../pages/admin/AdminHomePage';
import FormulaireManager from '../pages/admin/FormulaireManager';
import GestionTypesRdv from '../pages/admin/GestionTypesRdv';
import StatistiquesAdmin from '../pages/admin/StatistiquesAdmin';
import GestionUtilisateurs from '../pages/admin/GestionUtilisateurs';
import GestionAbonnements from '../pages/admin/GestionAbonnements';
import ParametresSysteme from '../pages/admin/ParametresSysteme';
import LogsEtRapports from '../pages/admin/LogsEtRapports';
import SurveillanceSysteme from '../pages/admin/SurveillanceSysteme';
import MaintenanceEtSauvegardes from '../pages/admin/MaintenanceEtSauvegardes';

const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Routes publiques */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePageNew />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="services" element={<ServicesPage />} />
          <Route path="prendre-rdv" element={<PrendreRdvPage />} />
          <Route path="reservation" element={<ReservationPage />} />
          <Route path="reservation-workflow" element={<ReservationWorkflow />} />
          <Route path="client" element={<OperatorClientHomePage />} />
          <Route path="admin-portal" element={<AdminHomePage />} />
          <Route path="comptes-test" element={<ComptesTestPage />} />
          <Route path="connexion-urls" element={<ConnexionUrlsPage />} />
          
          {/* Routes d'authentification dans le layout public */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          
          {/* Routes opérateur */}
          <Route path="operateur">
            <Route path="login" element={<LoginPage />} />
          </Route>
          
          {/* Routes client */}
          <Route path="client">
            <Route path="login" element={<LoginPage />} />
          </Route>
        </Route>

        {/* Route admin login séparée */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Routes pour les liens partagés - sans header ni footer */}
        <Route path="/" element={<MinimalLayout />}>
          <Route path="rdv/:token" element={<PriseRdvSharedLink />} />
          <Route path="rdv-token/:token" element={<PriseRdvSharedLink />} />
          <Route path="confirmation-rdv/:id" element={<ConfirmationRdvPage />} />
        </Route>

        {/* Routes opérateur protégées */}
        <Route path="/operateur/*" element={
          <OperatorProtectedRoute>
            <OperatorLayout />
          </OperatorProtectedRoute>
        }>
          <Route index element={<OperatorDashboardHome />} />
          <Route path="dashboard" element={<OperatorDashboardHome />} />
          <Route path="planning" element={<PlanningOperateur />} />
          <Route path="formulaires" element={<FormBuilderNew />} />
          <Route path="creneaux" element={<Navigate to="/operateur/plages-creneaux" replace />} />
          <Route path="plages-creneaux" element={<PlagesCreneauxPage />} />
          <Route path="profil" element={<Navigate to="/operateur/configuration" replace />} />
          <Route path="types-creneaux" element={<TypesCreneauxManager />} />
          <Route path="clients" element={<ClientsManager />} />
          <Route path="rdv-clients" element={<RdvClientsPage />} />
          <Route path="gestion-rdv-clients" element={<GestionRdvClientsPage />} />
          <Route path="parametres" element={<ParametresOperateur />} />
          <Route path="rapports" element={<RapportsOperateur />} />
          <Route path="configuration" element={<ConfigurationOperateur />} />
          <Route path="notifications" element={<OperateurNotifications />} />
          <Route path="abonnement" element={<AbonnementOperateur />} />
          <Route path="liens-partage" element={<LiensPartagePage />} />
        </Route>

        {/* Routes client protégées */}
        <Route path="/client/*" element={
          <ClientProtectedRoute>
            <ClientLayout />
          </ClientProtectedRoute>
        }>
          <Route index element={<Navigate to="/client/dashboard" replace />} />
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="nouveau-rdv" element={<NouveauRdvPage />} />
          <Route path="mes-rdv" element={<MesRendezVous />} />
          <Route path="notifications" element={<ClientNotifications />} />
          <Route path="profil" element={<ProfilPage />} />
        </Route>

        {/* Routes client publiques (sans layout client) */}
        <Route path="/mes-rdv" element={<PublicLayout />}>
          <Route index element={<MesRendezVous />} />
        </Route>

        {/* Routes admin protégées */}
        <Route path="/admin" element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="types-rdv" element={<GestionTypesRdv />} />
          <Route path="formulaires" element={<FormulaireManager />} />
          <Route path="statistiques" element={<StatistiquesAdmin />} />
          <Route path="utilisateurs" element={<GestionUtilisateurs />} />
          <Route path="abonnements" element={<GestionAbonnements />} />
          <Route path="logs" element={<LogsEtRapports />} />
          <Route path="surveillance" element={<SurveillanceSysteme />} />
          <Route path="maintenance" element={<MaintenanceEtSauvegardes />} />
          <Route path="parametres" element={<ParametresSysteme />} />
        </Route>

        {/* Routes temporaires pour le développement */}
        <Route path="/dashboard/*" element={<div>Dashboard (À implémenter)</div>} />
        <Route path="/test-notifications" element={<TestNotifications />} />
        <Route path="/test-api" element={<TestApiPage />} />
        <Route path="/test-features" element={<FeatureTestPage />} />

        {/* Route de fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
