import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Calendar,
  MapPin,
  Phone,
  Star,
  FileText,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search as SearchIcon,
  Grid3X3,
  List,
  ChevronLeft,
  ChevronRight,
  Euro,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";

// Type pour les réservations du backend
type BackendReservation = {
  _id: string;
  listing: {
    _id: string;
    title: string;
    price: number;
    images: string[];
    location: string;
  };
  renter: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
  };
  owner: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
  };
  startDate: string;
  endDate: string;
  totalPrice: number;
  totalDays: number;
  status: ReservationStatus;
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
};

const getStatusConfig = (status: ReservationStatus) => {
  switch (status) {
    case "pending":
      return {
        label: "En attente de validation",
        color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
        icon: Clock,
      };
    case "approved":
      return {
        label: "Confirmée",
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
        icon: CheckCircle,
      };
    case "rejected":
      return {
        label: "Refusée",
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        icon: XCircle,
      };
    case "completed":
      return {
        label: "Terminée",
        color: "bg-muted text-muted-foreground",
        icon: CheckCircle,
      };
    case "cancelled":
      return {
        label: "Annulée",
        color: "bg-destructive/10 text-destructive",
        icon: XCircle,
      };
    default:
      return {
        label: status,
        color: "bg-muted text-muted-foreground",
        icon: AlertCircle,
      };
  }
};

const MyRentals = () => {
  const { user } = useAuth();
  const { getReservationsByRenter } = useReservations();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const ITEMS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState(1);

  const allReservations = useMemo(() => {
    return user ? getReservationsByRenter(user.id) : [];
  }, [user, getReservationsByRenter]);

  const filteredReservations = useMemo(() => {
    return allReservations.filter((reservation) => {
      const matchesSearch =
        !searchQuery ||
        (reservation.listing?.title && reservation.listing.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        `${reservation.owner.firstName} ${reservation.owner.lastName}`.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || reservation.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allReservations, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredReservations.length / ITEMS_PER_PAGE);
  const paginatedReservations = useMemo(() => {
    return filteredReservations.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
    );
  }, [filteredReservations, currentPage]);

  const activeRentals = allReservations.filter(
    (r) => r.status === "pending" || r.status === "approved"
  ).length;
  const pastRentals = allReservations.filter(
    (r) => r.status === "completed" || r.status === "cancelled" || r.status === "rejected"
  ).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-card border-b border-border sticky top-16 lg:top-20 z-20 shadow-sm backdrop-blur-md bg-card/95">
        <div className="container mx-auto px-4 pt-6 pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Mes locations
              </h1>
              <p className="text-muted-foreground">
                {filteredReservations.length} location{filteredReservations.length > 1 ? "s" : ""} trouvée{filteredReservations.length > 1 ? "s" : ""}
              </p>
            </div>

            <div className="flex items-center gap-3">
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

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Rechercher une location..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-12 h-12 text-base bg-muted/30 border-2 focus-visible:ring-primary"
              />
            </div>

            {/* Status Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => {
                  setStatusFilter("all");
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                Toutes ({allReservations.length})
              </button>
              <button
                onClick={() => {
                  setStatusFilter("pending");
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === "pending"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                En attente ({allReservations.filter((r) => r.status === "pending").length})
              </button>
              <button
                onClick={() => {
                  setStatusFilter("approved");
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === "approved"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                Confirmées ({activeRentals})
              </button>
              <button
                onClick={() => {
                  setStatusFilter("completed");
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === "completed"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                Terminées ({pastRentals})
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {filteredReservations.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">
              {searchQuery || statusFilter !== "all"
                ? "Aucun résultat"
                : "Aucune location pour le moment"}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              {searchQuery || statusFilter !== "all"
                ? "Essayez de modifier vos filtres"
                : "Trouvez l'objet parfait pour votre prochain projet"}
            </p>
            <Link to="/annonces">
              <Button size="lg" className="gap-2">
                <SearchIcon className="w-5 h-5" />
                Parcourir les annonces
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Rentals Grid */}
            <div
              className={`grid gap-6 ${
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1"
              }`}
            >
              {paginatedReservations.map((reservation) => {
                // Vérifications de sécurité pour éviter les erreurs null/undefined
                if (!reservation || !reservation._id) {
                  return null;
                }
                
                const statusConfig = getStatusConfig(reservation.status);
                const StatusIcon = statusConfig.icon;
                const canSeePhone = reservation.status === "approved";

                return (
                  <div
                    key={reservation._id}
                    className={`group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 ${
                      viewMode === "list" ? "flex" : ""
                    }`}
                  >
                    <Link
                      to={reservation.listing?._id ? `/annonce/${reservation.listing._id}` : "#"}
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
                          src={reservation.listing?.images?.[0] || "/placeholder.jpg"}
                          alt={reservation.listing?.title || "Annonce"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="absolute top-3 left-3">
                        <Badge className={statusConfig.color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                      </div>
                    </Link>

                    <div className="p-4 flex-1">
                      <Link to={reservation.listing?._id ? `/annonce/${reservation.listing._id}` : "#"}>
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                          {reservation.listing?.title || "Annonce non disponible"}
                        </h3>
                      </Link>

                      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(reservation.startDate).toLocaleDateString("fr-FR")} -{" "}
                          {new Date(reservation.endDate).toLocaleDateString("fr-FR")}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {reservation.owner.firstName[0]}{reservation.owner.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {reservation.owner.firstName} {reservation.owner.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Propriétaire
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-1">
                          <Euro className="w-4 h-4" />
                          <span className="font-semibold text-primary">
                            {reservation.totalPrice}€
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {reservation.totalDays} jour(s)
                        </div>
                      </div>

                      {canSeePhone && reservation.owner.phoneNumber && (
                        <div className="flex items-center gap-2 text-sm bg-green-50 p-2 rounded">
                          <Phone className="w-4 h-4 text-green-600" />
                          <span className="text-green-800">{reservation.owner.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={page === currentPage ? "default" : "outline"}
                      size="icon"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  )
                )}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default MyRentals;
