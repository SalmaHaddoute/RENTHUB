import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search as SearchIcon,
  MapPin,
  SlidersHorizontal,
  Grid3X3,
  List,
  Heart,
  Star,
  ChevronLeft,
  ChevronRight,
  Euro,
} from "lucide-react";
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
  rating?: number;
  reviewCount?: number;
  owner?: { firstName: string; lastName: string; email: string; _id?: string };
};

import {
  Drill,
  Camera,
  Tent,
  Speaker,
  Dumbbell,
  Laptop,
  ChefHat,
  Flower2,
  Car,
  PartyPopper,
  Baby,
  Gamepad2,
  Music,
  Shirt,
  Bike,
  Plane,
} from "lucide-react";

const themes = [
  { id: "bricolage", name: "Bricolage", icon: Drill },
  { id: "photo-video", name: "Photo & Vidéo", icon: Camera },
  { id: "camping", name: "Camping", icon: Tent },
  { id: "sono-musique", name: "Sono & Musique", icon: Speaker },
  { id: "sport", name: "Sport", icon: Dumbbell },
  { id: "electronique", name: "Électronique", icon: Laptop },
  { id: "cuisine", name: "Cuisine", icon: ChefHat },
  { id: "jardinage", name: "Jardinage", icon: Flower2 },
  { id: "vehicules", name: "Véhicules", icon: Car },
  { id: "evenements", name: "Événements", icon: PartyPopper },
  { id: "bebe-enfant", name: "Bébé & Enfant", icon: Baby },
  { id: "jeux-video", name: "Jeux vidéo", icon: Gamepad2 },
  { id: "instruments", name: "Instruments", icon: Music },
  { id: "mode", name: "Mode & Luxe", icon: Shirt },
  { id: "velo", name: "Vélos", icon: Bike },
  { id: "voyage", name: "Voyage", icon: Plane },
];

const categoriesList = themes.map(t => t.name);

import { useSearchParams } from "react-router-dom";

const Search = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialLocation = searchParams.get("l") || "";
  const initialCategoryParam = searchParams.get("category") || "";

  const categoryIdToName: Record<string, string> = {
    "bricolage": "Bricolage",
    "photo-video": "Photo & Vidéo",
    "camping": "Camping",
    "sono-musique": "Sono & Musique",
    "sport": "Sport",
    "electronique": "Électronique",
    "cuisine": "Cuisine",
    "jardinage": "Jardinage",
    "vehicules": "Véhicules",
    "evenements": "Événements",
    "bebe-enfant": "Bébé & Enfant",
    "jeux-video": "Jeux vidéo",
    "instruments": "Instruments",
    "mode": "Mode & Luxe",
    "velo": "Vélos",
    "voyage": "Voyage",
  };

  const initialCategory =
    (initialCategoryParam && categoryIdToName[initialCategoryParam]) ||
    initialCategoryParam;

  const [listings, setListings] = useState<Listing[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchLocation, setSearchLocation] = useState(initialLocation);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const ITEMS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    const fetchListings = async () => {
      try {
        const params = new URLSearchParams();
        if (selectedCategories[0]) {
          params.set("category", selectedCategories[0]);
        }
        if (searchQuery.trim()) {
          params.set("q", searchQuery.trim());
        }
        const url =
          params.toString().length > 0
            ? `http://localhost:5000/api/listings?${params.toString()}`
            : "http://localhost:5000/api/listings";
        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();
        if (Array.isArray(data)) {
          setListings(data);
          setCurrentPage(1);
        } else {
          setListings([]);
        }
      } catch (e) {
        setListings([]);
      }
    };
    fetchListings();
    return () => controller.abort();
  }, [searchQuery, selectedCategories]);

  const updateCategoryParam = (categories: string[]) => {
    const newParams = new URLSearchParams(searchParams);
    if (categories.length > 0) {
      // Find the key for the name
      const id = Object.keys(categoryIdToName).find(key => 
        categories.includes(categoryIdToName[key])
      );
      if (id) {
        newParams.set("category", id);
      } else {
        newParams.set("category", categories[0]);
      }
    } else {
      newParams.delete("category");
    }
    setSearchParams(newParams);
    setCurrentPage(1); // Reset page on category change
  };

  // Load user favorites
  useEffect(() => {
    const loadFavorites = async () => {
      if (user) {
        try {
          const userFavorites = await apiClient.getFavorites();
          const favoritesSet = new Set(userFavorites.map((fav: { _id: string }) => fav._id));
          setFavorites(favoritesSet);
        } catch (error) {
          console.error('Error loading favorites:', error);
        }
      }
    };
    loadFavorites();
  }, [user]);

  const toggleFavorite = async (id: string) => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour ajouter aux favoris.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiClient.toggleFavorite(id);
      
      // Update local favorites state
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (response.isFavorite) {
          newFavorites.add(id);
        } else {
          newFavorites.delete(id);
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

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      const next = prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category];
      updateCategoryParam(next);
      return next;
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSearchLocation("");
    setSelectedCategories([]);
    setPriceRange([0, 500]);
    setCurrentPage(1);
  };

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = searchLocation.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesQuery = !q
        ? true
        : [listing.title, listing.category].join(" ").toLowerCase().includes(q);

      const matchesLocation = !loc
        ? true
        : (listing.location || "").toLowerCase().includes(loc);

      const matchesPrice =
        listing.price >= priceRange[0] && listing.price <= priceRange[1];

      const matchesCategories =
        selectedCategories.length === 0
          ? true
          : selectedCategories.includes(listing.category);

      return (
        matchesQuery && matchesLocation && matchesPrice && matchesCategories
      );
    });
  }, [priceRange, searchLocation, searchQuery, selectedCategories, listings]);

  const totalPages = Math.ceil(filteredListings.length / ITEMS_PER_PAGE);
  const paginatedListings = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredListings.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredListings, currentPage]);

  const PriceFilterPopover = () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2 h-10 border-2">
          <Euro className="w-4 h-4" />
          <span>Prix</span>
          {(priceRange[0] > 0 || priceRange[1] < 500) && (
            <span className="ml-1 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              !
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-6" align="start">
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold leading-none text-lg">Fourchette de prix</h4>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setPriceRange([0, 500])}
              className="h-8 px-2 text-primary hover:bg-primary/5"
            >
              Réinitialiser
            </Button>
          </div>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="min-price-pop" className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Prix Minimum</Label>
              <div className="relative">
                <Input
                  id="min-price-pop"
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                  className="h-12 text-lg pr-10 font-bold bg-muted/30 border-2 focus-visible:ring-primary"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-lg pointer-events-none text-foreground/50">€</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-price-pop" className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Prix Maximum</Label>
              <div className="relative">
                <Input
                  id="max-price-pop"
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="h-12 text-lg pr-12 font-bold bg-muted/30 border-2 focus-visible:ring-primary"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-lg pointer-events-none text-foreground/50">€+</span>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Search Header */}
      <div className="bg-card border-b border-border sticky top-16 lg:top-20 z-20 shadow-sm backdrop-blur-md bg-card/95">
        <div className="container mx-auto px-4 pt-6 pb-2">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative group">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Que recherchez-vous ?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-base bg-muted/30 border-2 focus-visible:ring-primary"
              />
            </div>
            <div className="relative w-full md:w-64 group">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Localisation"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="pl-12 h-12 text-base bg-muted/30 border-2 focus-visible:ring-primary"
              />
            </div>
            <Button size="lg" className="h-12 px-8 shadow-md hover:shadow-xl transition-all">
              Rechercher
            </Button>
          </div>

          {/* Theme Bar */}
          <div className="flex items-center gap-8 overflow-x-auto no-scrollbar pb-1">
            {themes.map((theme) => {
              const isSelected = selectedCategories.includes(theme.name);
              return (
                <button
                  key={theme.id}
                  onClick={() => {
                    let next;
                    if (isSelected) {
                      next = [];
                    } else {
                      next = [theme.name];
                    }
                    setSelectedCategories(next);
                    updateCategoryParam(next);
                  }}
                  className={`flex flex-col items-center gap-2 min-w-fit px-1 border-b-2 transition-all pb-3 group ${
                    isSelected 
                      ? "border-primary text-primary opacity-100 scale-110" 
                      : "border-transparent text-muted-foreground opacity-60 hover:opacity-100 hover:border-border"
                  }`}
                >
                  <theme.icon className={`${isSelected ? "w-6 h-6" : "w-5 h-5"} transition-all group-hover:scale-110`} />
                  <span className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${isSelected ? "text-primary" : ""}`}>
                    {theme.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="w-full">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {searchQuery ? `Résultats pour "${searchQuery}"` : "Toutes les annonces"}
                </h1>
                <p className="text-muted-foreground">
                  {filteredListings.length} annonces trouvées
                </p>
              </div>

              <div className="flex items-center gap-3">
                <PriceFilterPopover />



                {(selectedCategories.length > 0 || priceRange[0] > 0 || priceRange[1] < 500) && (
                  <Button variant="ghost" className="h-10 text-primary hover:text-primary hover:bg-primary/5 font-semibold" onClick={resetFilters}>
                    Réinitialiser
                  </Button>
                )}

                {/* View Toggle */}
                <div className="hidden sm:flex items-center border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 transition-colors ${
                      viewMode === "grid"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <Grid3X3 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 transition-colors ${
                      viewMode === "list"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters Tags */}
            {(selectedCategories.length > 0 || priceRange[0] > 0 || priceRange[1] < 500) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedCategories.map((cat) => (
                  <div
                    key={cat}
                    className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {cat}
                    <button onClick={() => toggleCategory(cat)}>
                      <SlidersHorizontal className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                ))}
                {(priceRange[0] > 0 || priceRange[1] < 500) && (
                  <div className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    {priceRange[0]}€ - {priceRange[1]}€+
                    <button onClick={() => setPriceRange([0, 500])}>
                      <SlidersHorizontal className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="text-xs h-7"
                >
                  Effacer tout
                </Button>
              </div>
            )}

            {/* Listings Grid */}
            <div
              className={`grid gap-6 ${
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1"
              }`}
            >
              {paginatedListings.map((listing) => (
                <Link
                  key={listing._id}
                  to={`/annonce/${listing._id}`}
                  className={`group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 ${
                    viewMode === "list" ? "flex" : ""
                  }`}
                >
                  <div
                    className={`relative ${
                      viewMode === "list" ? "w-48 flex-shrink-0" : ""
                    }`}
                  >
                    <div
                      className={`${
                        viewMode === "list" ? "h-full" : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={listing.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(listing._id);
                      }}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                        favorites.has(listing._id)
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-card/80 backdrop-blur-sm text-foreground hover:bg-card"
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          favorites.has(listing._id) ? "fill-current" : ""
                        }`}
                      />
                    </button>
                    <div className="absolute top-3 left-3 bg-card/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium">
                      {listing.category}
                    </div>
                  </div>

                  <div className="p-4 flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                      {listing.title}
                    </h3>

                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                      <MapPin className="w-4 h-4" />
                      {listing.location}
                    </div>

                    <div className="flex items-center gap-1 mb-4">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-medium text-sm">
                        {listing.rating ?? 0}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        ({listing.reviewCount ?? 0} avis)
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-muted" />
                        <span className="text-sm text-muted-foreground">
                          {listing.owner ? `${listing.owner.firstName} ${listing.owner.lastName}` : "—"}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-primary">
                          {listing.price}€
                        </span>
                        <span className="text-sm text-muted-foreground">
                          /jour
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}

              {filteredListings.length === 0 && (
                <div className="col-span-full py-12 text-center bg-muted/30 rounded-2xl border-2 border-dashed border-muted">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <SearchIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Aucun résultat trouvé</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Nous n'avons trouvé aucune annonce correspondant à vos critères. Essayez de modifier vos filtres ou de réinitialiser la recherche.
                  </p>
                  <Button onClick={resetFilters}>Réinitialiser tous les filtres</Button>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={page === currentPage ? "default" : "outline"}
                    size="icon"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Search;
