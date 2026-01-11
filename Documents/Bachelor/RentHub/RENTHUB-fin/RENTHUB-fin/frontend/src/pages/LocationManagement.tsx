import { useState, useMemo } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Calendar,
  MapPin,
  Phone,
  Star,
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
  Eye,
  Edit,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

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

const getPaymentStatusConfig = (status: string) => {
  switch (status) {
    case "paid":
      return {
        label: "Payée",
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      };
    case "pending":
      return {
        label: "En attente",
        color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      };
    case "refunded":
      return {
        label: "Remboursée",
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      };
    default:
      return {
        label: status,
        color: "bg-muted text-muted-foreground",
      };
  }
};

const LocationManagement = () => {
  const { user } = useAuth();
  const { reservations, updateReservationStatus } = useReservations();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | "all">("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filtrer les réservations du loueur connecté
  const ownerReservations = useMemo(() => {
    if (!user) return [];
    return reservations.filter(reservation => reservation.owner._id === user.id);
  }, [reservations, user]);

  // Statistiques
  const stats = useMemo(() => {
    const active = ownerReservations.filter(r => r.status === "approved").length;
    const pending = ownerReservations.filter(r => r.status === "pending").length;
    const completed = ownerReservations.filter(r => r.status === "completed").length;
    const total = ownerReservations.length;

    return { active, pending, completed, total };
  }, [ownerReservations]);

  // Filtrer les réservations
  const filteredReservations = useMemo(() => {
    let filtered = ownerReservations;

    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.renter.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.renter.lastName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    if (paymentFilter !== "all") {
      filtered = filtered.filter(r => r.paymentStatus === paymentFilter);
    }

    return filtered;
  }, [ownerReservations, searchTerm, statusFilter, paymentFilter]);

  const handleMarkAsReturned = async (reservationId: string) => {
    try {
      console.log('Tentative de marquer comme retournée:', reservationId);
      
      await updateReservationStatus(reservationId, "completed");
      
      toast({
        title: "Location marquée comme retournée",
        description: "La location a été marquée comme terminée avec succès.",
      });
      
      // Forcer le rafraîchissement des données
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error: unknown) {
      console.error("Error marking reservation as completed:", error);
      
      let errorMessage = "Impossible de marquer la location comme retournée.";
      if (error instanceof Error) {
        if (error.message.includes('Not authorized')) {
          errorMessage = "Vous n'êtes pas autorisé à effectuer cette action.";
        } else if (error.message.includes('Reservation not found')) {
          errorMessage = "Réservation introuvable.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Gestion des locations
          </h1>
          <p className="text-muted-foreground">
            Gérez toutes vos locations et suivez leur statut
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-2xl font-bold text-blue-600">{stats.total}</span>
              </div>
              <h3 className="font-medium">Total locations</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <span className="text-2xl font-bold text-green-600">{stats.active}</span>
              </div>
              <h3 className="font-medium">Locations actives</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
                <span className="text-2xl font-bold text-amber-600">{stats.pending}</span>
              </div>
              <h3 className="font-medium">En attente</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-purple-600" />
                </div>
                <span className="text-2xl font-bold text-purple-600">{stats.completed}</span>
              </div>
              <h3 className="font-medium">Terminées</h3>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher une location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === "all" ? "default" : "outline"}
                  onClick={() => setStatusFilter("all")}
                  size="sm"
                >
                  Tous les statuts
                </Button>
                <Button
                  variant={statusFilter === "pending" ? "default" : "outline"}
                  onClick={() => setStatusFilter("pending")}
                  size="sm"
                >
                  En attente
                </Button>
                <Button
                  variant={statusFilter === "approved" ? "default" : "outline"}
                  onClick={() => setStatusFilter("approved")}
                  size="sm"
                >
                  Actives
                </Button>
                <Button
                  variant={statusFilter === "completed" ? "default" : "outline"}
                  onClick={() => setStatusFilter("completed")}
                  size="sm"
                >
                  Terminées
                </Button>
              </div>

              {/* View Mode */}
              <div className="flex gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  onClick={() => setViewMode("grid")}
                  size="sm"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "outline"}
                  onClick={() => setViewMode("list")}
                  size="sm"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Locations List */}
        {filteredReservations.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="text-center py-12">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucune location</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" || paymentFilter !== "all"
                  ? "Aucune location ne correspond à vos critères de recherche."
                  : "Vous n'avez aucune location pour le moment."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
            {filteredReservations.map((reservation) => {
              const StatusConfig = getStatusConfig(reservation.status);
              const PaymentConfig = getPaymentStatusConfig(reservation.paymentStatus);
              const StatusIcon = StatusConfig.icon;

              // Debug: afficher le statut de chaque réservation
              console.log('Reservation status:', reservation.status, 'ID:', reservation._id);

              return (
                <Card key={reservation._id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                          {reservation.listing.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{reservation.listing.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          {reservation.totalPrice}€
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {reservation.totalDays} jour{reservation.totalDays > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center gap-2 mb-4 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>
                        {new Date(reservation.startDate).toLocaleDateString('fr-FR')} - {new Date(reservation.endDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>

                    {/* Renter Info */}
                    <div className="flex items-center gap-3 mb-4 p-3 bg-muted/50 rounded-lg">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs">
                          {reservation.renter.firstName[0]}{reservation.renter.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {reservation.renter.firstName} {reservation.renter.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {reservation.renter.email}
                        </p>
                      </div>
                      {reservation.status === "approved" && reservation.renter.phoneNumber && (
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="w-4 h-4" />
                          <span>{reservation.renter.phoneNumber}</span>
                        </div>
                      )}
                    </div>

                    {/* Status Badges */}
                    <div className="flex items-center gap-2 mb-4">
                      <Badge className={StatusConfig.color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {StatusConfig.label}
                      </Badge>
                      <Badge className={PaymentConfig.color}>
                        {PaymentConfig.label}
                      </Badge>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link to={`/annonce/${reservation.listing._id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <Eye className="w-4 h-4 mr-1" />
                          Voir
                        </Button>
                      </Link>
                      
                      {reservation.status === "completed" ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled
                          className="gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Déjà retournée
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleMarkAsReturned(reservation._id)}
                          className="gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Retournée
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default LocationManagement;
