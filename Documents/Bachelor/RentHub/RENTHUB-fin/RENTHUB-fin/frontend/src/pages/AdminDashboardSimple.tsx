import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import LocationConfirmationModal from "@/components/LocationConfirmationModal";
import {
  Users,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  MapPin,
  Euro,
  Phone,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";
import { Link } from "react-router-dom";

const AdminDashboardSimple = () => {
  const { reservations, updateReservationStatus, canSeePhone } = useReservations();
  const { toast } = useToast();
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<any>(null);

  const pendingReservations = reservations.filter((r) => r.status === "pending");
  const approvedReservations = reservations.filter((r) => r.status === "approved");
  const rejectedReservations = reservations.filter((r) => r.status === "rejected");

  const filteredReservations =
    filter === "all"
      ? reservations
      : reservations.filter((r) => r.status === filter);

  // Fetch all listings
  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await apiClient.getListings();
        setListings(response || []);
      } catch (error) {
        console.error('Error fetching listings:', error);
        setListings([]);
      } finally {
        setListingsLoading(false);
      }
    };

    fetchListings();
  }, []);

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await apiClient.getUsers();
        setUsers(response || []);
      } catch (error) {
        console.error('Error fetching users:', error);
        setUsers([]);
      } finally {
        setUsersLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const statusLabels = {
    pending: {
      label: "En attente",
      color: "hsl(45, 93%, 47%)",
    },
    approved: {
      label: "Approuvées",
      color: "hsl(142, 76%, 36%)",
    },
    rejected: {
      label: "Rejetées",
      color: "hsl(0, 84%, 60%)",
    },
  };

  const handleStatusUpdate = async (id: string, status: ReservationStatus) => {
    await updateReservationStatus(id, status);
    toast({
      title: status === "approved" ? "Réservation approuvée" : "Réservation rejetée",
      description:
        status === "approved"
          ? "Le locataire peut maintenant voir le numéro de téléphone."
          : "La réservation a été rejetée.",
    });
  };

  const handleConfirmLocation = (reservation: any) => {
    setSelectedReservation(reservation);
    setShowConfirmationModal(true);
  };

  const handleConfirmReservation = async (reservationId: string) => {
    await updateReservationStatus(reservationId, "approved");
  };

  const stats = [
    {
      title: "Total Réservations",
      value: reservations.length,
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      title: "En attente",
      value: pendingReservations.length,
      icon: Clock,
      color: "text-yellow-600",
    },
    {
      title: "Approuvées",
      value: approvedReservations.length,
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Rejetées",
      value: rejectedReservations.length,
      icon: XCircle,
      color: "text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Tableau de Bord Admin</h1>
          <p className="text-muted-foreground">
            Gérez les réservations et validez les demandes.
          </p>
        </div>

        {/* Actions rapides */}
        <div className="flex flex-wrap gap-3 mb-8">
          <Link to="/admin/heatmap">
            <Button className="gap-2">
              <MapPin className="w-4 h-4" />
              Heatmap
            </Button>
          </Link>
          <Link to="/admin/finances">
            <Button className="gap-2" variant="outline">
              <Euro className="w-4 h-4" />
              Finances
            </Button>
          </Link>
          <Link to="/admin/annonces">
            <Button className="gap-2" variant="outline">
              <Package className="w-4 h-4" />
              Annonces
            </Button>
          </Link>
          <Link to="/admin/utilisateurs">
            <Button className="gap-2" variant="outline">
              <Users className="w-4 h-4" />
              Utilisateurs
            </Button>
          </Link>
          <Link to="/admin/reservations">
            <Button className="gap-2" variant="outline">
              <Calendar className="w-4 h-4" />
              Réservations
            </Button>
          </Link>
          <Link to="/admin/reviews">
            <Button className="gap-2" variant="outline">
              <MessageSquare className="w-4 h-4" />
              Reviews
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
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

        {/* Recent Reservations */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredReservations.slice(0, 5).map((reservation) => (
                <div key={reservation._id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {reservation.renter?.firstName?.[0]}{reservation.renter?.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {reservation.renter?.firstName} {reservation.renter?.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {reservation.listing?.title}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={statusLabels[reservation.status]?.color}>
                      {statusLabels[reservation.status]?.label}
                    </Badge>
                    {canSeePhone(reservation) && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span className="text-sm">{reservation.renter?.phoneNumber || 'Non disponible'}</span>
                      </div>
                    )}
                    {reservation.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleConfirmLocation(reservation)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Accepter
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusUpdate(reservation._id, "rejected")}
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Modal de confirmation de location */}
        {selectedReservation && (
          <LocationConfirmationModal
            isOpen={showConfirmationModal}
            onClose={() => {
              setShowConfirmationModal(false);
              setSelectedReservation(null);
            }}
            reservation={selectedReservation}
            onConfirm={handleConfirmReservation}
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboardSimple;
