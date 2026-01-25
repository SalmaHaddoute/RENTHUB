import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DollarSign, Package, Star, Calendar, MapPin, Euro, Phone, TrendingUp, BarChart3, Clock, CheckCircle, XCircle, MessageSquare, ArrowRight, FileText, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";
import { apiClient } from "@/api";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts";

const LoueurDashboard = () => {
  const { user } = useAuth();
  const { getReservationsByOwner } = useReservations();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "confirmed">("all");
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);

  const allReservations = user ? getReservationsByOwner(user.id) : [];
  const pendingReservations = allReservations.filter((r) => r.status === "pending");
  const approvedReservations = allReservations.filter((r) => r.status === "approved");
  const confirmedReservations = allReservations.filter((r) => r.status === "confirmed");

  const filteredReservations =
    filter === "all"
      ? allReservations
      : filter === "pending"
      ? pendingReservations
      : filter === "approved"
      ? approvedReservations
      : confirmedReservations;

  const totalRevenue = confirmedReservations.reduce((sum, r) => sum + r.totalPrice, 0);

  // Fetch user's listings
  useEffect(() => {
    const fetchListings = async () => {
      if (!user) return;
      
      try {
        const response = await apiClient.getListings();
        setListings(response.filter(l => l.owner?._id === user?.id) || []);
      } catch (error) {
        console.error('Error fetching listings:', error);
        setListings([]);
      } finally {
        setListingsLoading(false);
      }
    };

    fetchListings();
  }, [user]);

  const handleConfirmReservation = async (reservationId: string) => {
    try {
      await apiClient.updateReservation(reservationId, { status: 'confirmed' });
      // Refresh reservations
      window.location.reload();
    } catch (error) {
      console.error('Error confirming reservation:', error);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
      try {
        await apiClient.deleteListing(listingId);
        setListings(prev => prev.filter(l => l._id !== listingId));
      } catch (error) {
        console.error('Error deleting listing:', error);
      }
    }
  };

  const activeListings = listings.filter(l => l.isActive !== false).length;
  const averageRating = 4.9; // Mock data

  // Chart data - Revenue over last 6 months
  const revenueData = [
    { month: "Jan", revenue: 450, reservations: 8 },
    { month: "Fév", revenue: 620, reservations: 12 },
    { month: "Mar", revenue: 580, reservations: 10 },
    { month: "Avr", revenue: 750, reservations: 15 },
    { month: "Mai", revenue: 890, reservations: 18 },
    { month: "Juin", revenue: 1020, reservations: 22 },
  ];

  // Reservations by status data
  const statusData = [
    { name: "Confirmées", value: approvedReservations.length, color: "hsl(142, 76%, 36%)" },
    { name: "En attente", value: pendingReservations.length, color: "hsl(45, 93%, 47%)" },
    { name: "Rejetées", value: allReservations.filter((r) => r.status === "rejected").length, color: "hsl(0, 84%, 60%)" },
    { name: "Terminées", value: allReservations.filter((r) => r.status === "completed").length, color: "hsl(217, 91%, 60%)" },
  ].filter((item) => item.value > 0);

  // Chart config
  const chartConfig = {
    revenue: {
      label: "Revenus",
      color: "hsl(174, 62%, 32%)",
    },
    reservations: {
      label: "Réservations",
      color: "hsl(16, 85%, 60%)",
    },
  };

  const stats = [
    {
      title: "Revenus totaux",
      value: `${totalRevenue}€`,
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      title: "Annonces actives",
      value: activeListings.toString(),
      icon: Package,
      color: "text-blue-500",
    },
    {
      title: "Demandes en attente",
      value: pendingReservations.length.toString(),
      icon: Calendar,
      color: "text-amber-500",
    },
    {
      title: "Note globale",
      value: averageRating.toFixed(1),
      icon: Star,
      color: "text-yellow-500",
    },
  ];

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
          label: "Approuvée (à confirmer)",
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Tableau de bord</h1>
            <p className="text-muted-foreground">
              Gérez vos annonces et suivez vos performances.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/gestion-contracts">
              <Button className="gap-2">
                <FileText className="w-4 h-4" />
                Gestion Contrats
              </Button>
            </Link>
            <Link to="/analyse-performance">
              <Button className="gap-2" variant="outline">
                <BarChart3 className="w-4 h-4" />
                Analyse Performance
              </Button>
            </Link>
            <Link to="/gestion-assurances">
              <Button className="gap-2" variant="outline">
                <Shield className="w-4 h-4" />
                Gestion Assurances
              </Button>
            </Link>
            <Link to="/feedback">
              <Button size="lg" className="gap-2">
                <MessageSquare className="w-5 h-5" />
                Voir tous les reviews
              </Button>
            </Link>
            <Link to="/gestion-locations">
              <Button size="lg" className="gap-2" variant="outline">
                <Calendar className="w-5 h-5" />
                Gérer les locations
              </Button>
            </Link>
            <Link to="/publier">
              <Button size="lg" className="gap-2">
                <Package className="w-5 h-5" />
                Nouvelle annonce
              </Button>
            </Link>
          </div>
        </div>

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

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Évolution des revenus
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(174, 62%, 32%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(174, 62%, 32%)", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Reservations by Status Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Réservations par statut
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ChartContainer config={chartConfig}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Aucune donnée disponible</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Demandes de location</CardTitle>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilter("all")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filter === "all"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Toutes ({allReservations.length})
                  </button>
                  <button
                    onClick={() => setFilter("pending")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filter === "pending"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    En attente ({pendingReservations.length})
                  </button>
                  <button
                    onClick={() => setFilter("approved")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filter === "approved"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Approuvées ({approvedReservations.length})
                  </button>
                  <button
                    onClick={() => setFilter("confirmed")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filter === "confirmed"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Réservées ({confirmedReservations.length})
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredReservations.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Aucune demande de location
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReservations.map((reservation) => {
                    const statusConfig = getStatusConfig(reservation.status);
                    const canSeeRenterPhone = reservation.status === "approved" || reservation.status === "confirmed";
                    return (
                      <div
                        key={reservation._id}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-border rounded-xl hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <Avatar className="w-12 h-12">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {reservation.renter?.firstName?.[0]}{reservation.renter?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-semibold text-lg">
                              {reservation.listing?.title || 'Annonce sans titre'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Par {reservation.renter?.firstName} {reservation.renter?.lastName}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>
                                  {new Date(reservation.startDate).toLocaleDateString("fr-FR")} -{" "}
                                  {new Date(reservation.endDate).toLocaleDateString("fr-FR")}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Euro className="w-4 h-4" />
                                <span className="font-semibold">{reservation.totalPrice}€</span>
                              </div>
                              {canSeeRenterPhone && reservation.renter?.phoneNumber && (
                                <div className="flex items-center gap-1 px-3 py-1 bg-primary/10 rounded-lg">
                                  <Phone className="w-4 h-4 text-primary" />
                                  <span className="font-semibold text-primary">
                                    {reservation.renter.phoneNumber}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge className={statusConfig.color}>
                          {statusConfig.label}
                        </Badge>
                        
                        {/* Actions pour le loueur */}
                        {reservation.status === "approved" && (
                          <div className="flex gap-2 mt-2">
                            <Button
                              size="sm"
                              onClick={() => handleConfirmReservation(reservation._id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Confirmer
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Listings Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Mes annonces
              </CardTitle>
              <Link to="/publier">
                <Button size="sm" className="gap-2">
                  <Package className="w-4 h-4" />
                  Nouvelle annonce
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {listingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement des annonces...</p>
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune annonce</h3>
                <p className="text-muted-foreground">
                  Vous n'avez pas encore publié d'annonce.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <Card key={listing._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-muted relative">
                      {listing.images && listing.images.length > 0 ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1566073741259-4a960f0e0f3?w=400&h=300&fit=crop';
                        }}
                      />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                          <Package className="w-12 h-12 text-primary/30" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <Badge className={listing.isActive !== false ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {listing.isActive !== false ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-1">{listing.title}</h3>
                      <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{listing.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{listing.location}</span>
                        </div>
                        <div className="text-lg font-bold text-primary">
                          {listing.price}€
                          <span className="text-sm text-muted-foreground">/mois</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-3 border-t">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {listing.category}
                          </Badge>
                          {listing.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{listing.rating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Link to={`/annonces/${listing._id}/edit`}>
                            <Button size="sm" variant="outline" className="text-blue-600 hover:text-blue-700">
                              Modifier
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteListing(listing._id)}
                          >
                            Supprimer
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default LoueurDashboard;
