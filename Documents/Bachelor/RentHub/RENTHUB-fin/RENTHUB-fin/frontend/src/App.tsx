import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import type { ReactElement } from "react";
import { AuthProvider, useAuth, type UserRole } from "./contexts/AuthContext";
import { ReservationProvider } from "./contexts/ReservationContext";

// Component to scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top when path changes
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import SearchWithFeatures from "./pages/SearchWithFeatures";
import ListingDetail from "./pages/ListingDetail";
import CreateListing from "./pages/CreateListing";
import Favorites from "./pages/Favorites";

import MyRentals from "./pages/MyRentals";
import MyListings from "./pages/MyListings";
import Profile from "./pages/Profile";
import HowItWorks from "./pages/HowItWorks";
import Categories from "./pages/Categories";
import Reviews from "./pages/Reviews";

import AdminDashboardSimple from "./pages/AdminDashboardSimple";
import AdminListings from "./pages/AdminListings";
import AdminUsers from "./pages/AdminUsers";
import AdminReservations from "./pages/AdminReservations";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminReviews from "./pages/AdminReviews";
import AdminHeatmapSimple from "./pages/AdminHeatmapSimple";
import AdminFinancialManagementSimple from "./pages/AdminFinancialManagementSimple";
import Reclamations from "./pages/Reclamations";
import Feedback from "./pages/Feedback";
import CreateComplaint from "./pages/CreateComplaint";
import LoueurDashboard from "./pages/LoueurDashboard";
import LocationManagement from "./pages/LocationManagement";
import LoueurAdvancedServicesSimple from "./pages/LoueurAdvancedServicesSimple";
import LocataireAdvancedFeaturesSimple from "./pages/LocataireAdvancedFeaturesSimple";
import GestionContracts from "./pages/GestionContracts";
import AnalysePerformance from "./pages/AnalysePerformance";
import GestionAssurances from "./pages/GestionAssurances";
import RechercheVocale from "./pages/RechercheVocale";
import RechercheGPS from "./pages/RechercheGPS";
import ProgrammeFidelite from "./pages/ProgrammeFidelite";
import SelectRole from "./pages/SelectRole";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const RequireAuth = ({ children }: { children: ReactElement }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  return children;
};

const RequireRole = ({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: ReactElement;
}) => {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  // If user has no role, redirect to role selection
  if (!role) return <Navigate to="/choisir-role" replace />;
  if (!allowed.includes(role)) return <Navigate to="/" replace />;
  return children;
};

const RequireAuthForPublish = ({ children }: { children: ReactElement }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/inscription" replace />;
  return children;
};

const RequireNoRole = ({ children }: { children: ReactElement }) => {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) {
    const pending = localStorage.getItem("renthub_pending_signup");
    if (pending) {
      return children;
    }
    return <Navigate to="/connexion" replace />;
  }
  // If user already has a role, redirect based on role
  if (role === "locataire") return <Navigate to="/annonces" replace />;
  if (role === "loueur") return <Navigate to="/tableau-de-bord" replace />;
  if (role === "admin") return <Navigate to="/admin" replace />;
  // User is authenticated but has no role - allow access
  return children;
};

// Component to redirect locataire from home to /annonces
const HomeRedirect = () => {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated && role === "locataire") {
    return <Navigate to="/annonces" replace />;
  }
  return <Index />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ReservationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/connexion" element={<Auth />} />
            <Route path="/inscription" element={<Auth />} />
            <Route
              path="/choisir-role"
              element={
                <RequireNoRole>
                  <SelectRole />
                </RequireNoRole>
              }
            />
            <Route path="/annonces" element={<SearchWithFeatures />} />
            <Route path="/annonce/:id" element={<ListingDetail />} />
            <Route
              path="/publier"
              element={
                <RequireAuthForPublish>
                  <RequireRole allowed={["loueur", "admin"]}>
                    <CreateListing />
                  </RequireRole>
                </RequireAuthForPublish>
              }
            />
            <Route
              path="/mes-favoris"
              element={
                <RequireAuth>
                  <RequireRole allowed={["locataire"]}>
                    <Favorites />
                  </RequireRole>
                </RequireAuth>
              }
            />

            <Route
              path="/mes-locations"
              element={
                <RequireAuth>
                  <RequireRole allowed={["locataire"]}>
                    <MyRentals />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/reviews"
              element={
                <RequireAuth>
                  <RequireRole allowed={["locataire"]}>
                    <Reviews />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/create-complaint"
              element={
                <RequireAuth>
                  <RequireRole allowed={["locataire"]}>
                    <CreateComplaint />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/mes-annonces"
              element={
                <RequireAuth>
                  <RequireRole allowed={["loueur", "admin"]}>
                    <MyListings />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/profil"
              element={
                <RequireAuth>
                  <Profile />
                </RequireAuth>
              }
            />
            <Route path="/categories" element={<Categories />} />
            <Route path="/comment-ca-marche" element={<HowItWorks />} />

            <Route
              path="/admin"
              element={
                <RequireRole allowed={["admin"]}>
                  <AdminDashboardSimple />
                </RequireRole>
              }
            />
            <Route
              path="/admin/annonces"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminListings />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/admin/utilisateurs"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminUsers />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/admin/reservations"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminReservations />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/admin/analyses"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminAnalytics />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/admin/reviews"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminReviews />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/admin/heatmap"
              element={
                <RequireRole allowed={["admin"]}>
                  <AdminHeatmapSimple />
                </RequireRole>
              }
            />
            <Route
              path="/admin/finances"
              element={
                <RequireAuth>
                  <RequireRole allowed={["admin"]}>
                    <AdminFinancialManagementSimple />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/reclamations"
              element={
                <RequireAuth>
                  <RequireRole allowed={["locataire"]}>
                    <Reclamations />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/feedback"
              element={
                <RequireAuth>
                  <RequireRole allowed={["loueur"]}>
                    <Feedback />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/tableau-de-bord"
              element={
                <RequireAuth>
                  <RequireRole allowed={["loueur"]}>
                    <LoueurDashboard />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/gestion-locations"
              element={
                <RequireAuth>
                  <RequireRole allowed={["loueur"]}>
                    <LocationManagement />
                  </RequireRole>
                </RequireAuth>
              }
            />
            <Route
              path="/services-avances"
              element={
                <RequireRole allowed={["loueur"]}>
                  <LoueurAdvancedServicesSimple />
                </RequireRole>
              }
            />
            <Route
              path="/gestion-contracts"
              element={
                <RequireRole allowed={["loueur"]}>
                  <GestionContracts />
                </RequireRole>
              }
            />
            <Route
              path="/analyse-performance"
              element={
                <RequireRole allowed={["loueur"]}>
                  <AnalysePerformance />
                </RequireRole>
              }
            />
            <Route
              path="/gestion-assurances"
              element={
                <RequireRole allowed={["loueur"]}>
                  <GestionAssurances />
                </RequireRole>
              }
            />
            <Route
              path="/fonctionnalites-avancees"
              element={
                <RequireRole allowed={["locataire"]}>
                  <LocataireAdvancedFeaturesSimple />
                </RequireRole>
              }
            />
            <Route
              path="/recherche-vocale"
              element={
                <RequireRole allowed={["locataire"]}>
                  <RechercheVocale />
                </RequireRole>
              }
            />
            <Route
              path="/recherche-gps"
              element={
                <RequireRole allowed={["locataire"]}>
                  <RechercheGPS />
                </RequireRole>
              }
            />
            <Route
              path="/programme-fidelite"
              element={
                <RequireRole allowed={["locataire"]}>
                  <ProgrammeFidelite />
                </RequireRole>
              }
            />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ReservationProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
