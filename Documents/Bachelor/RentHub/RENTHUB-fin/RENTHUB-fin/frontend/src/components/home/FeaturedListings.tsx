import { Link } from "react-router-dom";
import { Heart, Star, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";
import { useToast } from "@/hooks/use-toast";

type Listing = {
  _id: string;
  title: string;
  price: number;
  location: string;
  category: string;
  images?: string[];
  owner?: { firstName: string; lastName: string; email: string };
};

const FeaturedListings = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/listings");
        const data = await res.json();
        if (Array.isArray(data)) {
          setListings(data.slice(0, 6));
        }
      } catch (e) {
        // Silent fail in home; optionally show a toast if available
      }
    };
    fetchListings();
  }, []);

  // Load user favorites
  useEffect(() => {
    const loadFavorites = async () => {
      if (user && user.id) {
        try {
          const userFavorites = await apiClient.getFavorites();
          const favoritesSet = new Set(userFavorites.map((fav: { _id: string }) => fav._id));
          setFavorites(favoritesSet);
        } catch (error: unknown) {
          // Si l'erreur est une session expirée, ne pas l'afficher
          if (error instanceof Error && error.message?.includes('Session expirée')) {
            return;
          }
          console.error('Error loading favorites:', error);
        }
      }
    };
    loadFavorites();
  }, [user]);

  const handleToggleFavorite = async (e: React.MouseEvent, listingId: string) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour ajouter aux favoris.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiClient.toggleFavorite(listingId);
      
      // Update local favorites state
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (response.isFavorite) {
          newFavorites.add(listingId);
        } else {
          newFavorites.delete(listingId);
        }
        return newFavorites;
      });

      toast({
        title: response.isFavorite ? "Ajouté aux favoris" : "Retiré des favoris",
        description: response.isFavorite 
          ? "L'annonce a été ajoutée à vos favoris." 
          : "L'annonce a été retirée de vos favoris.",
      });
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue.",
        variant: "destructive",
      });
    }
  };

  return (
    <section className="py-20 lg:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-3">
              Annonces populaires
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl">
              Les objets les plus demandés par notre communauté
            </p>
          </div>
          <Link 
            to="/annonces" 
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
          >
            Voir toutes les annonces
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {listings.map((listing, index) => (
            <Link
              key={listing._id}
              to={`/annonce/${listing._id}`}
              className="group bg-card rounded-2xl overflow-hidden card-elevated"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={listing.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Category Badge */}
                <div className="absolute top-3 left-3 px-3 py-1 bg-card/90 backdrop-blur-sm rounded-full text-xs font-medium">
                  {listing.category}
                </div>

                {/* Favorite Button */}
                <button 
                  className="absolute top-3 right-3 w-9 h-9 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-card transition-colors"
                  onClick={(e) => handleToggleFavorite(e, listing._id)}
                >
                  <Heart 
                    className={`w-4 h-4 ${
                      favorites.has(listing._id) 
                        ? "fill-primary text-primary" 
                        : "text-foreground"
                    }`} 
                  />
                </button>
              </div>

              {/* Content */}
              <div className="p-5">
                {/* Owner */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-muted" />
                  <span className="text-sm text-muted-foreground">
                    {listing.owner ? `${listing.owner.firstName} ${listing.owner.lastName}` : "—"}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-display font-semibold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                  {listing.title}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1 text-muted-foreground text-sm mb-3">
                  <MapPin className="w-4 h-4" />
                  {listing.location}
                </div>

                {/* Rating & Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="font-semibold text-sm">5.0</span>
                    <span className="text-muted-foreground text-sm">(0)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-display font-bold text-xl text-foreground">
                      {listing.price}€
                    </span>
                    <span className="text-muted-foreground text-sm">/jour</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button size="lg" variant="outline" asChild>
            <Link to="/annonces">
              Découvrir plus d'annonces
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;
