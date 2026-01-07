import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight, MapPin } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append("q", searchQuery);
    if (location) params.append("l", location);
    const qs = params.toString();
    navigate(qs ? `/annonces?${qs}` : "/annonces");
  };

  const stats = [
    { value: "50K+", label: "Objets disponibles" },
    { value: "25K+", label: "Membres actifs" },
    { value: "4.8", label: "Note moyenne" },
  ];

  return (
    <section className="relative min-h-[90vh] flex items-center gradient-primary overflow-hidden">
      {/* Background Pattern */}
      {/* Floating Elements */}

      <div className="container mx-auto px-4 py-20 lg:py-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/10 backdrop-blur-sm rounded-full text-card text-sm font-medium mb-8 animate-fade-in border-2 border-card/30 hover:bg-card/20 hover:border-card/50 transition-all">
            <span className="w-2 h-2 bg-secondary rounded-full animate-pulse" />
            Nouveau : Validation rapide des réservations
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-card mb-6 animate-slide-up">
            Louez ce dont vous avez besoin,{" "}
            <span className="text-accent">rentabilisez</span> ce que vous
            n'utilisez pas
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl text-card/80 mb-10 max-w-2xl mx-auto animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            RentHub connecte des milliers de particuliers pour louer des objets
            du quotidien. Économique, écologique et pratique.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="bg-card rounded-2xl p-3 shadow-2xl max-w-4xl mx-auto mb-10 animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Que cherchez-vous ?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 border-0 bg-muted/50 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Localisation"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-12 h-12 border-0 bg-muted/50 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-8">
                Rechercher
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </form>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-up"
            style={{ animationDelay: "0.3s" }}
          >
            {!isAuthenticated ? (
              <>
                <Button
                  variant="hero"
                  size="xl"
                  asChild
                  className="hover:opacity-100 hover:shadow-none"
                >
                  <Link to="/inscription">Publier une annonce</Link>
                </Button>
                <Button variant="hero-outline" size="xl" asChild>
                  <Link to="/comment-ca-marche">Comment ça marche</Link>
                </Button>
              </>
            ) : role === "loueur" ? (
              <>
                <Button variant="hero" size="xl" asChild>
                  <Link to="/tableau-de-bord">Tableau de bord</Link>
                </Button>
                <Button variant="hero-outline" size="xl" asChild>
                  <Link to="/publier">Ajouter une annonce</Link>
                </Button>
              </>
            ) : role === "locataire" ? (
              <>
                <Button variant="hero" size="xl" asChild>
                  <Link to="/annonces">Parcourir les objets</Link>
                </Button>
                <Button variant="hero-outline" size="xl" asChild>
                  <Link to="/mes-locations">Mes locations</Link>
                </Button>
              </>
            ) : (
              <Button variant="hero" size="xl" asChild>
                <Link to="/admin">Espace Admin</Link>
              </Button>
            )}
          </div>

          {/* Stats */}
          <div
            className="flex flex-wrap justify-center gap-8 lg:gap-16 animate-fade-in"
            style={{ animationDelay: "0.5s" }}
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl lg:text-4xl font-bold text-card mb-1">
                  {stat.value}
                </div>
                <div className="text-card/70 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute -bottom-px left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block w-full"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
