import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Package,
  Plus,
  Search,
  User,
  UserPlus,
  Heart,
  LogIn,
  LogOut,
  Store,
  Users,
  BarChart3,
  Calendar,
  Star,
  MessageSquare,
  Flag,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, role } = useAuth();

  const navLinks = [];
  const mainNavLinks = [];

  // For Loueurs: Add "Mes annonces", "Feedback", "Publier" and "Gestion des locations"
  if (role === "loueur") {
    navLinks.push(
      { href: "/mes-annonces", label: "Mes annonces", icon: Store },
      { href: "/feedback", label: "Feedback", icon: MessageSquare },
      { href: "/publier", label: "Publier", icon: Plus },
      { href: "/gestion-locations", label: "Gestion des locations", icon: Calendar }
    );
  } else if (role === "admin") {
    // For Admins: Add admin navigation links (Dashboard is "/")
    navLinks.push(
      { href: "/admin/annonces", label: "Annonces", icon: Package },
      { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
      { href: "/admin/reservations", label: "Réservations", icon: Calendar },
      { href: "/admin/analyses", label: "Analyses", icon: BarChart3 },
      { href: "/admin/reviews", label: "Reviews", icon: MessageSquare }
    );
  } else if (role === "locataire") {
    // For locataire: Show Parcourir in main nav
    mainNavLinks.push({ href: "/annonces", label: "Parcourir", icon: Search });
  } else {
    // For non-authenticated: Show Parcourir
    mainNavLinks.push({ href: "/annonces", label: "Parcourir", icon: Search });
  }

  // User links - different for locataire vs loueur/admin
  const userLinks = [];
  
  if (role === "locataire") {
    // For locataire: Favoris, Mes locations, and Reviews
    userLinks.push(
      { href: "/favoris", label: "Mes favoris", icon: Heart },
      { href: "/mes-locations", label: "Mes locations", icon: Package },
      { href: "/reviews", label: "Reviews", icon: Star },
      { href: "/reclamations", label: "Réclamations", icon: Flag }
    );
  }
  // Admin has no userLinks

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border text-foreground">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2 font-display font-bold text-lg lg:text-xl text-foreground"
            >
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />
              </div>
              <span>
                Rent<span className="text-primary">Hub</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation - Centered */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {mainNavLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {userLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === link.href
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="hidden xl:inline">{link.label}</span>
                  </Link>
                ))}
                <div className="w-px h-6 bg-border mx-2" />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="relative h-10 w-10 rounded-full"
                    >
                      <Avatar className="h-10 w-10 bg-primary/10">
                        <AvatarFallback className="text-primary font-semibold">
                          {user?.firstName?.[0]?.toUpperCase() || user?.email[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal text-sm">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email} •{" "}
                          <span className="capitalize">{role}</span>
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/profil">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profil</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Déconnexion</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/connexion"
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-base font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors h-9"
                >
                  <LogIn className="w-4 h-4" />
                  Connexion
                </Link>
                <Link to="/inscription">
                  <Button
                    size="sm"
                    className="gap-2 h-9 text-base font-medium shadow-sm hover:shadow transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Inscription
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border animate-fade-in">
            <nav className="flex flex-col gap-2">
              {[...mainNavLinks, ...navLinks, ...(isAuthenticated ? userLinks : [])].map(
                (link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === link.href
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                    }`}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                )
              )}
              <div className="h-px bg-border my-2" />
              {isAuthenticated ? (
                <div className="px-4 py-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Déconnexion
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2 px-4">
                  <Link to="/connexion" className="flex-1">
                    <Button variant="outline" className="w-full text-sm">
                      Connexion
                    </Button>
                  </Link>
                  <Link to="/inscription" className="flex-1">
                    <Button className="w-full text-sm">Inscription</Button>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
