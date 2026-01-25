import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Heart,
  MapPin,
  Star,
  Trash2,
  Search as SearchIcon,
  Grid3X3,
  List,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";

const Favorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { toast } = useToast();

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Récupérer le token depuis l'objet utilisateur stocké
        const storedUser = localStorage.getItem('renthub_user');
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const token = userData?.token;
        
        if (!token) {
          console.error('No token found in stored user data');
          setFavorites([]);
          setLoading(false);
          return;
        }

        const response = await fetch('http://localhost:5000/api/users/favorites', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            console.error('Unauthorized - Invalid or expired token');
          } else {
            console.error(`HTTP error! status: ${response.status}`);
          }
          setFavorites([]);
        } else {
          const favoritesData = await response.json();
          setFavorites(Array.isArray(favoritesData) ? favoritesData : []);
        }
      } catch (error) {
        console.error('Error fetching favorites:', error);
        setFavorites([]);
        toast({
          title: "Erreur",
          description: "Impossible de charger vos favoris.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();

    // Listen for favorites updates from other pages
    const handleFavoritesUpdate = () => {
      fetchFavorites();
    };

    window.addEventListener('favoritesUpdated', handleFavoritesUpdate);

    return () => {
      window.removeEventListener('favoritesUpdated', handleFavoritesUpdate);
    };
  }, [user, toast]);

  const handleRemoveFavorite = async (listingId: string) => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        toast({
          title: "Erreur d'authentification",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch('http://localhost:5000/api/users/favorites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ listingId: listingId })
      });
      
      if (!response.ok) {
        console.error('Failed to toggle favorite');
        throw new Error('Impossible de retirer des favoris');
      }
      
      const result = await response.json();
      
      if (!result.isFavorite) {
        // Successfully removed from favorites
        setFavorites(favorites.filter(fav => fav._id !== listingId));
        toast({
          title: "Retiré des favoris",
          description: "L'annonce a été retirée de vos favoris.",
        });
      }
    } catch (error) {
      console.error('Error removing favorite:', error);
      toast({
        title: "Erreur",
        description: "Impossible de retirer des favoris.",
        variant: "destructive",
      });
    }
  };

  const filteredFavorites = favorites.filter((favorite) =>
    favorite.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    favorite.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement de vos favoris...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Connectez-vous pour voir vos favoris</h2>
            <p className="text-muted-foreground mb-6">
              Vous devez être connecté pour accéder à vos favoris.
            </p>
            <Link to="/login">
              <Button>Se connecter</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mes Favoris</h1>
            <p className="text-muted-foreground">
              {filteredFavorites.length} annonce{filteredFavorites.length > 1 ? 's' : ''} en favoris
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher dans vos favoris..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Favorites Grid/List */}
        {filteredFavorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">
              {searchTerm ? "Aucun favori trouvé" : "Aucun favori"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {searchTerm 
                ? "Essayez une autre recherche." 
                : "Commencez à ajouter des annonces à vos favoris."}
            </p>
            <Link to="/annonces">
              <Button>Parcourir les annonces</Button>
            </Link>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }
          >
            {filteredFavorites.map((favorite) => (
              <div
                key={favorite._id}
                className={`group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all ${
                  viewMode === "list" ? "flex" : ""
                }`}
              >
                <div className={viewMode === "list" ? "w-48 h-32" : "aspect-[4/3]"}>
                  <img
                    src={favorite.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                    alt={favorite.title}
                    className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                      viewMode === "list" ? "rounded-l-xl" : "rounded-t-xl"
                    }`}
                  />
                </div>
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold group-hover:text-primary transition-colors mb-1">
                        {favorite.title}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                        <MapPin className="w-4 h-4" />
                        {favorite.location}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemoveFavorite(favorite._id)}
                      className="ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-medium">
                        {favorite.rating ?? 0}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({favorite.reviewCount ?? 0})
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-primary">
                        {favorite.price}€
                      </span>
                      <span className="text-sm text-muted-foreground">
                        /jour
                      </span>
                    </div>
                  </div>
                  <Link to={`/annonce/${favorite._id}`}>
                    <Button className="w-full mt-3">
                      Voir l'annonce
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;


