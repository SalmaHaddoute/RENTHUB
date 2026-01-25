import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Heart,
  MapPin,
  Star,
  ChevronLeft,
  ChevronRight,
  Check,
  Calendar as CalendarIcon,
  Phone,
  AlertCircle,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useReservations } from "@/contexts/ReservationContext";
import { apiClient } from "@/api";

type Listing = {
  _id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  deposit?: number;
  location: string;
  address?: string;
  images?: string[];
  features?: string[];
  rules?: string[];
  availability?: { minDays?: number; maxDays?: number };
  rating?: number;
  reviewCount?: number;
  owner?: { _id?: string; firstName: string; lastName: string; email: string; phoneNumber?: string };
};

const ListingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { createReservation, canSeePhone, getReservationsByListing } = useReservations();
  const [listing, setListing] = useState<Listing | null>(null);
  const [similarListings, setSimilarListings] = useState<Listing[]>([]);
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Date[] | undefined>();
  const [showOwnerDialog, setShowOwnerDialog] = useState(false);
  const { toast } = useToast();

  // Get reservations for this listing
  const listingReservations = listing ? getReservationsByListing(listing._id) : [];
  const activeReservation = listingReservations.find(r => r.status === 'confirmed');
  const pendingReservation = listingReservations.find(r => r.status === 'pending');
  const approvedReservation = listingReservations.find(r => r.status === 'approved');

  // Check if listing is favorite
  useEffect(() => {
    if (listing && user) {
      // Check if listing is in user's favorites
      const checkFavorite = async () => {
        try {
          const favorites = await apiClient.getFavorites();
          const isFav = favorites.some(fav => fav._id === listing._id);
          setIsFavorite(isFav);
        } catch (error) {
          console.error('Error checking favorite:', error);
        }
      };
      checkFavorite();
    }
  }, [listing, user]);

  const handleToggleFavorite = async () => {
    console.log('=== TOGGLE FAVORITE CLICKED ===');
    console.log('User:', user);
    console.log('Listing:', listing);
    
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour ajouter des favoris.",
        variant: "destructive",
      });
      return;
    }

    if (!listing) {
      console.error('No listing data available');
      return;
    }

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

      console.log('Frontend: Toggling favorite for listing:', listing._id);
      
      const response = await fetch('http://localhost:5000/api/users/favorites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ listingId: listing._id })
      });
      
      if (!response.ok) {
        console.error('Failed to toggle favorite');
        throw new Error('Impossible de modifier les favoris');
      }
      
      const result = await response.json();
      console.log('Frontend: Toggle response:', result);
      
      setIsFavorite(result.isFavorite);
      
      // Update favorites in the Favorites page context if needed
      if (window.location.pathname === '/favoris') {
        // If we're on the favorites page, trigger a refresh
        window.dispatchEvent(new CustomEvent('favoritesUpdated'));
      }
      
      toast({
        title: result.isFavorite ? "Ajouté aux favoris" : "Retiré des favoris",
        description: result.isFavorite 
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

  useEffect(() => {
    const controller = new AbortController();
    const fetchListing = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/listings/${id}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (res.ok) {
          setListing(data);
          setCurrentImage(0);
          if (data?.category) {
            const rel = await fetch(
              `http://localhost:5000/api/listings?category=${encodeURIComponent(
                data.category
              )}`
            );
            const relData = await rel.json();
            if (Array.isArray(relData)) {
              setSimilarListings(
                relData.filter((l: Listing) => l._id !== data._id).slice(0, 6)
              );
            } else {
              setSimilarListings([]);
            }
          } else {
            setSimilarListings([]);
          }
        } else {
          setListing(null);
        }
      } catch (e) {
        setListing(null);
        setSimilarListings([]);
      }
    };
    fetchListing();
    return () => controller.abort();
  }, [id]);

  const handleReservation = async () => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour réserver.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDates || selectedDates.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner des dates.",
        variant: "destructive",
      });
      return;
    }

    // Calculer le nombre de jours
    const startDate = selectedDates[0];
    const endDate = selectedDates[selectedDates.length - 1];
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Vérifier les limites
    const minDays = listing?.availability?.minDays || 1;
    const maxDays = listing?.availability?.maxDays || 30;

    if (totalDays < minDays) {
      toast({
        title: "Erreur",
        description: `Veuillez sélectionner au moins ${minDays} jour(s).`,
        variant: "destructive",
      });
      return;
    }

    if (totalDays > maxDays) {
      toast({
        title: "Erreur", 
        description: `La durée maximale est de ${maxDays} jour(s).`,
        variant: "destructive",
      });
      return;
    }

    console.log('Reservation data:', {
      listingId: listing?._id,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalDays,
      minDays,
      maxDays
    });

    try {
      await createReservation({
        listingId: (listing?._id || id || ""),
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      toast({
        title: "Demande envoyée !",
        description:
          "Votre demande de réservation a été envoyée. L'admin va la valider.",
      });
      setSelectedDates(undefined);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue.",
        variant: "destructive",
      });
    }
  };

  const showPhone = user && listing ? canSeePhone(listing._id, user.id) : false;

  const nextImage = () => {
    setCurrentImage((prev) =>
      prev === (listing?.images?.length || 0) - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImage((prev) =>
      prev === 0 ? (listing?.images?.length || 0) - 1 : prev - 1
    );
  };

  const totalDays = selectedDates?.length || 1;
  const totalPrice = (listing?.price || 0) * totalDays;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link
            to="/annonces"
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux annonces
          </Link>
          <span>/</span>
          <span className="text-foreground">{listing?.category || "—"}</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-muted">
                <img
                  src={listing?.images?.[currentImage] || "https://via.placeholder.com/800x500?text=Annonce"}
                  alt={listing?.title || "Annonce"}
                  className="w-full h-full object-cover"
                />
                {(listing?.images?.length || 0) > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-card transition-colors"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-card transition-colors"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {(listing?.images || []).map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImage(idx)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            idx === currentImage ? "bg-primary" : "bg-card/60"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              {(listing?.images?.length || 0) > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {(listing?.images || []).map((image, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImage(idx)}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                        idx === currentImage
                          ? "border-primary"
                          : "border-transparent hover:border-primary/50"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Vue ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <Badge className="mb-0">{listing?.category || "—"}</Badge>
                  {activeReservation && (
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      <Lock className="w-3 h-3 mr-1" />
                      En location
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                  {listing?.title || "Annonce"}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {listing?.location || "—"}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium text-foreground">
                      {listing?.rating ?? 0}
                    </span>
                    <span>({listing?.reviewCount ?? 0} avis)</span>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleFavorite}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? "fill-primary text-primary" : ""
                  }`}
                />
              </Button>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Description</h2>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {listing?.description || "—"}
              </p>
            </div>

            {/* Features */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Ce qui est inclus</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {(listing?.features || []).map((feature, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg"
                  >
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules */}
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Conditions de location
              </h2>
              <div className="space-y-3">
                {(listing?.rules || []).map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground">{rule}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Booking Card */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-bold text-primary">
                    {(listing?.price || 0)}€
                  </span>
                  <span className="text-muted-foreground">/jour</span>
                </div>

                {/* Calendar */}
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">
                    Sélectionnez vos dates
                  </label>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDates?.length
                          ? `${selectedDates.length} jour(s) sélectionné(s)`
                          : "Choisir les dates"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Sélectionnez vos dates</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="text-sm text-muted-foreground">
                          Durée: {listing?.availability?.minDays || 1} - {listing?.availability?.maxDays || 30} jours
                        </div>
                        <Calendar
                          mode="multiple"
                          selected={selectedDates}
                          onSelect={setSelectedDates}
                          className="rounded-md border"
                          disabled={(date) => date < new Date()}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {(listing?.price || 0)}€ x {totalDays} jour(s)
                    </span>
                    <span className="font-semibold">{totalPrice}€</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">{totalPrice}€</span>
                  </div>
                  <p className="text-xs text-muted-foreground text-center pt-2">
                    Paiement en espèces lors de la récupération
                  </p>
                </div>

                {activeReservation ? (
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Lock className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Cet objet est en location</h3>
                    <p className="text-muted-foreground mb-4">
                      Du {new Date(activeReservation.startDate).toLocaleDateString('fr-FR')} au {new Date(activeReservation.endDate).toLocaleDateString('fr-FR')}
                    </p>
                    <Badge className="bg-green-100 text-green-800">
                      Réservé
                    </Badge>
                  </div>
                </div>
              ) : approvedReservation ? (
                <>
                  {/* Reservation Approved Card */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Réservation approuvée</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {listing?.price}€
                          </div>
                          <div className="text-sm text-muted-foreground">par jour</div>
                        </div>
                      </div>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                        <p className="text-sm text-green-800">
                          Votre réservation a été approuvée par le loueur !
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {(listing?.price || 0)}€ x {approvedReservation.totalDays || 1} jour(s)
                      </span>
                      <span className="font-semibold">{approvedReservation.totalPrice || totalPrice}€</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{approvedReservation.totalPrice || totalPrice}€</span>
                    </div>
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      Paiement en espèces lors de la récupération
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => setShowOwnerDialog(true)}
                  >
                    Contacter le loueur
                  </Button>
                </>
              ) : pendingReservation ? (
                <>
                  {/* Pending Reservation Card */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Réservation en attente</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {listing?.price}€
                          </div>
                          <div className="text-sm text-muted-foreground">par jour</div>
                        </div>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                        <p className="text-sm text-yellow-800">
                          {pendingReservation?.status === 'pending' && 
                            "Votre réservation est en attente de validation par l'administrateur."
                          }
                          {pendingReservation?.status === 'approved' && 
                            "Votre réservation a été approuvée par l'administrateur. En attente de confirmation par le loueur."
                          }
                          {pendingReservation?.status === 'confirmed' && 
                            "Réservation confirmée ! Vous pouvez maintenant contacter le loueur."
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {(listing?.price || 0)}€ x {pendingReservation.totalDays || 1} jour(s)
                      </span>
                      <span className="font-semibold">{pendingReservation.totalPrice || totalPrice}€</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{pendingReservation.totalPrice || totalPrice}€</span>
                    </div>
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      Paiement en espèces lors de la récupération
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="w-full"
                    disabled
                  >
                    En attente de validation
                  </Button>
                </>
              ) : (
                <>
                  {/* Reservation Card */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Réserver cet objet</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {listing?.price}€
                          </div>
                          <div className="text-sm text-muted-foreground">par jour</div>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground mb-4">
                        Durée: {listing?.availability?.minDays || 1} - {listing?.availability?.maxDays || 30} jours
                      </div>
                      <Calendar
                        mode="multiple"
                        selected={selectedDates}
                        onSelect={setSelectedDates}
                        className="rounded-md border"
                        disabled={(date) => date < new Date()}
                      />
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {(listing?.price || 0)}€ x {totalDays} jour(s)
                      </span>
                      <span className="font-semibold">{totalPrice}€</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{totalPrice}€</span>
                    </div>
                    <p className="text-xs text-muted-foreground text-center pt-2">
                      Paiement en espèces lors de la récupération
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="w-full"
                    onClick={handleReservation}
                    disabled={!selectedDates || selectedDates.length === 0}
                  >
                    Réserver
                  </Button>
                </>
              )}
              </div>

              {/* Phone Number Card - Only visible if reservation confirmed by owner */}
              {showPhone ? (
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Phone className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Téléphone du loueur
                      </p>
                      <p className="font-semibold text-lg text-foreground">
                        {listing?.owner?.phoneNumber || "Non disponible"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Similar Listings */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Annonces similaires</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarListings.map((listing) => (
              <Link
                key={listing._id}
                to={`/annonce/${listing._id}`}
                className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={listing.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                    alt={listing.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold group-hover:text-primary transition-colors mb-2">
                    {listing.title}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                    <MapPin className="w-4 h-4" />
                    {listing.location}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-medium">
                        {listing.rating ?? 0}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({listing.reviewCount ?? 0})
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-primary">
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
          </div>
        </section>
      </main>

      <Footer />

      {/* Owner Contact Dialog */}
      <Dialog open={showOwnerDialog} onOpenChange={setShowOwnerDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Contacter le loueur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Owner Info */}
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                  {listing?.owner?.firstName?.[0]}{listing?.owner?.lastName?.[0]}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  {listing?.owner?.firstName} {listing?.owner?.lastName}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Propriétaire de l'objet
                </p>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Phone className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Téléphone</p>
                  <p className="font-medium">
                    {listing?.owner?.phoneNumber || "Non disponible"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-primary text-sm font-medium">@</span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Email</p>
                  <p className="font-medium text-sm">
                    {listing?.owner?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  window.location.href = `mailto:${listing?.owner?.email}`;
                }}
              >
                Envoyer un email
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (listing?.owner?.phoneNumber) {
                    window.location.href = `tel:${listing?.owner?.phoneNumber}`;
                  } else {
                    toast({
                      title: "Téléphone non disponible",
                      description: "Le loueur n'a pas partagé son numéro de téléphone.",
                      variant: "destructive",
                    });
                  }
                }}
              >
                Appeler
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Vous pouvez contacter le loueur pour finaliser les détails de la réservation.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ListingDetail;
