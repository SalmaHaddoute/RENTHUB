import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Calendar,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Euro,
  Phone,
  User,
  Package,
  Filter,
  Eye,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/api";

type AdminReservation = {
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
  status: "pending" | "approved" | "confirmed" | "rejected" | "cancelled" | "completed";
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
};

const getStatusConfig = (status: string) => {
  switch (status) {
    case "pending":
      return {
        label: "En attente",
        color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
        icon: Clock,
      };
    case "approved":
      return {
        label: "Approuvée (en attente de confirmation loueur)",
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
        icon: CheckCircle,
      };
    case "confirmed":
      return {
        label: "Réservée",
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
        icon: CheckCircle,
      };
    case "rejected":
      return {
        label: "Refusée",
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        icon: XCircle,
      };
    case "cancelled":
      return {
        label: "Annulée",
        color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
        icon: XCircle,
      };
    case "completed":
      return {
        label: "Terminée",
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
        icon: CheckCircle,
      };
    default:
      return {
        label: status,
        color: "bg-gray-100 text-gray-800",
        icon: Clock,
      };
  }
};

const AdminReservations = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        console.log('Fetching reservations from API...');
        const reservationsData = await apiClient.getReservations();
        console.log('Reservations received:', reservationsData);
        setReservations(reservationsData);
      } catch (error) {
        console.error("Error fetching reservations:", error);
        toast({ title: "Erreur", description: "Impossible de charger les réservations" });
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, [toast, user?.token]);

  const filteredReservations = reservations.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.renter.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.renter.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.owner.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.owner.lastName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || r.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (reservationId: string) => {
    try {
      await apiClient.updateReservation(reservationId, { status: 'approved' });
      const reservationsData = await apiClient.getReservations();
      setReservations(reservationsData);
      toast({ title: "Réservation approuvée" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'approuver la réservation" });
    }
  };

  const handleReject = async (reservationId: string) => {
    try {
      await apiClient.updateReservation(reservationId, { status: 'rejected' });
      const reservationsData = await apiClient.getReservations();
      setReservations(reservationsData);
      toast({ title: "Réservation refusée" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de refuser la réservation" });
    }
  };

  const stats = [
    {
      title: "Total Réservations",
      value: reservations.length.toString(),
      icon: Calendar,
      color: "text-blue-500",
    },
    {
      title: "En Attente",
      value: reservations.filter((r) => r.status === "pending").length.toString(),
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      title: "Approuvées",
      value: reservations.filter((r) => r.status === "approved").length.toString(),
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Rejetées",
      value: reservations.filter((r) => r.status === "rejected").length.toString(),
      icon: XCircle,
      color: "text-red-500",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">Chargement...</div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gestion des Réservations</h1>
          <p className="text-muted-foreground">
            Gérez toutes les réservations de la plateforme.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une réservation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("all")}
                >
                  Toutes
                </Button>
                <Button
                  variant={statusFilter === "pending" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("pending")}
                >
                  En attente
                </Button>
                <Button
                  variant={statusFilter === "approved" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("approved")}
                >
                  Approuvées
                </Button>
                <Button
                  variant={statusFilter === "confirmed" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("confirmed")}
                >
                  Réservées
                </Button>
                <Button
                  variant={statusFilter === "rejected" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("rejected")}
                >
                  Rejetées
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reservations List */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReservations.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune réservation trouvée</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((reservation) => {
                  const statusConfig = getStatusConfig(reservation.status);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <div
                      key={reservation._id}
                      className="border border-border rounded-xl p-6 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Listing Info */}
                        <div className="flex gap-4 lg:w-1/3">
                          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={reservation.listing?.images?.[0] || "/placeholder.jpg"}
                              alt={reservation.listing?.title || "Annonce"}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">
                              {reservation.listing?.title || "Annonce inconnue"}
                            </h3>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                              <MapPin className="w-4 h-4" />
                              {reservation.listing?.location || "Lieu inconnu"}
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-1">
                                <Euro className="w-4 h-4" />
                                <span className="font-medium">{reservation.totalPrice}€</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{reservation.totalDays} jours</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* People Info */}
                        <div className="lg:w-1/3 space-y-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-blue-100 text-blue-800">
                                {reservation.renter.firstName[0]}{reservation.renter.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">
                                {reservation.renter.firstName} {reservation.renter.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">Locataire</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-green-100 text-green-800">
                                {reservation.owner.firstName[0]}{reservation.owner.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">
                                {reservation.owner.firstName} {reservation.owner.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">Loueur</p>
                            </div>
                          </div>
                          
                          {/* Toujours afficher le téléphone du loueur pour l'admin */}
                          {reservation.owner.phoneNumber && (
                            <div className={`flex items-center gap-2 text-sm p-2 rounded ${
                              reservation.status === 'approved' 
                                ? 'bg-green-50' 
                                : 'bg-blue-50'
                            }`}>
                              <Phone className={`w-4 h-4 ${
                                reservation.status === 'approved' 
                                  ? 'text-green-600' 
                                  : 'text-blue-600'
                              }`} />
                              <span className={`${
                                reservation.status === 'approved' 
                                  ? 'text-green-800' 
                                  : 'text-blue-800'
                              }`}>
                                {reservation.owner.phoneNumber}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Status & Actions */}
                        <div className="lg:w-1/3 flex flex-col items-end justify-between">
                          <div className="space-y-2">
                            <Badge className={statusConfig.color}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {statusConfig.label}
                            </Badge>
                            <p className="text-xs text-muted-foreground">
                              {new Date(reservation.startDate).toLocaleDateString("fr-FR")} -{" "}
                              {new Date(reservation.endDate).toLocaleDateString("fr-FR")}
                            </p>
                          </div>
                          
                          {reservation.status === "pending" && (
                            <div className="flex gap-2 mt-4">
                              <Button
                                size="sm"
                                onClick={() => handleApprove(reservation._id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approuver
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject(reservation._id)}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Refuser
                              </Button>
                            </div>
                          )}
                          
                          {/* Afficher un message spécial quand approuvé */}
                          {reservation.status === "approved" && (
                            <div className="mt-4 text-center">
                              <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-2 rounded">
                                <CheckCircle className="w-4 h-4" />
                                <span>En attente de confirmation du loueur</span>
                              </div>
                            </div>
                          )}
                          
                          {/* Afficher un message spécial quand confirmé */}
                          {reservation.status === "confirmed" && (
                            <div className="mt-4 text-center">
                              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 p-2 rounded">
                                <CheckCircle className="w-4 h-4" />
                                <span>Réservation réservée par le loueur</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminReservations;
