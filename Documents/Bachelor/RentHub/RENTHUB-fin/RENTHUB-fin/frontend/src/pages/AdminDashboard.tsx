import { useMemo, useState, useEffect, useCallback } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import "@/styles/animations.css";
import {
  Users,
  Package,
  AlertCircle,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  MapPin,
  Euro,
  Phone,
  BarChart3,
  Star,
  MessageSquare,
  Trash2,
  Reply,
  ThumbsUp,
  Edit,
  Filter,
} from "lucide-react";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, type Review } from "@/api";
import { Link } from "react-router-dom";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts";

const AdminDashboard = () => {
  const { reservations, updateReservationStatus, canSeePhone } = useReservations();
  const { toast } = useToast();
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "pending" | "approved" | "rejected" | "reported">("all");
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);

  const pendingReservations = reservations.filter((r) => r.status === "pending");
  const approvedReservations = reservations.filter((r) => r.status === "approved");
  const rejectedReservations = reservations.filter((r) => r.status === "rejected");
  const completedReservations = reservations.filter((r) => r.status === "completed");

  const filteredReservations =
    filter === "all"
      ? reservations
      : reservations.filter((r) => r.status === filter);

  // Fetch all listings (not just user's listings)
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

  // Dynamic chart data - last 6 months based on reservations
  const reservationsData = useMemo(() => {
    const months: { month: string; pending: number; approved: number; rejected: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString("fr-FR", { month: "short" });
      months.push({ month: label.charAt(0).toUpperCase() + label.slice(1), pending: 0, approved: 0, rejected: 0 });
    }
    reservations.forEach((r) => {
      const created = new Date(r.createdAt);
      const diffMonths = (created.getFullYear() - now.getFullYear()) * 12 + (created.getMonth() - now.getMonth());
      if (diffMonths <= 0 && diffMonths >= -5) {
        const idx = months.length - 1 + diffMonths;
        if (idx >= 0 && idx < months.length) {
          if (r.status === "pending") months[idx].pending += 1;
          else if (r.status === "approved") months[idx].approved += 1;
          else if (r.status === "rejected") months[idx].rejected += 1;
        }
      }
    });
    return months;
  }, [reservations]);

  // Reservations by status data
  const statusData = [
    { name: "Approuvées", value: approvedReservations.length, color: "hsl(142, 76%, 36%)" },
    { name: "En attente", value: pendingReservations.length, color: "hsl(45, 93%, 47%)" },
    { name: "Rejetées", value: rejectedReservations.length, color: "hsl(0, 84%, 60%)" },
    { name: "Terminées", value: completedReservations.length, color: "hsl(217, 91%, 60%)" },
  ].filter((item) => item.value > 0);

  // Chart config
  const chartConfig = {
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

  // Mettez à jour le fetchReviews pour gérer tous les filtres
  const fetchReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);
      const params: {
        page: number;
        limit: number;
        status?: string;
      } = {
        page: 1,
        limit: 50,
      };

      if (reviewFilter === "pending") {
        params.status = "pending";
      } else if (reviewFilter === "approved") {
        params.status = "approved";
      } else if (reviewFilter === "rejected") {
        params.status = "rejected";
      } else if (reviewFilter === "reported") {
        params.status = "reported";
      }
      // Pour "all", pas besoin de paramètre status

      const response = await apiClient.getAllReviewsForAdmin(params);
      setReviews(response.reviews || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les reviews.",
        variant: "destructive",
      });
    } finally {
      setReviewsLoading(false);
    }
  }, [reviewFilter, toast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleApproveReview = async (reviewId: string) => {
    try {
      await apiClient.approveReview(reviewId);
      toast({
        title: "Review approuvée",
        description: "La review est maintenant visible publiquement.",
      });
      fetchReviews();
    } catch (error) {
      console.error("Error approving review:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'approuver la review.",
        variant: "destructive",
      });
    }
  };

  const handleRejectReview = async (reviewId: string) => {
    try {
      await apiClient.rejectReview(reviewId);
      toast({
        title: "Review rejetée",
        description: "La review a été rejetée.",
      });
      fetchReviews();
    } catch (error) {
      console.error("Error rejecting review:", error);
      toast({
        title: "Erreur",
        description: "Impossible de rejeter la review.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette review ?")) {
      return;
    }

    try {
      await apiClient.deleteReview(reviewId);
      toast({
        title: "Review supprimée",
        description: "La review a été supprimée avec succès.",
      });
      fetchReviews();
    } catch (error) {
      console.error("Error deleting review:", error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la review.",
        variant: "destructive",
      });
    }
  };

  const handleReplyToReview = async (reviewId: string, replyText: string) => {
    try {
      await apiClient.replyToReview(reviewId, replyText);
      toast({
        title: "Réponse envoyée",
        description: "Votre réponse a été ajoutée à la review.",
      });
      fetchReviews();
    } catch (error) {
      console.error("Error replying to review:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la réponse.",
        variant: "destructive",
      });
    }
  };

  const stats = [
    {
      title: "Réservations en attente",
      value: pendingReservations.length.toString(),
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Réservations approuvées",
      value: approvedReservations.length.toString(),
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Réservations rejetées",
      value: rejectedReservations.length.toString(),
      icon: XCircle,
      color: "text-red-500",
    },
    {
      title: "Total réservations",
      value: reservations.length.toString(),
      icon: TrendingUp,
      color: "text-blue-500",
    },
  ];

  const getStatusConfig = (status: ReservationStatus) => {
    switch (status) {
      case "pending":
        return {
          label: "En attente",
          color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
          icon: Clock,
        };
      case "approved":
        return {
          label: "Approuvée",
          color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
          icon: CheckCircle,
        };
      case "rejected":
        return {
          label: "Rejetée",
          color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
          icon: XCircle,
        };
      default:
        return {
          label: status,
          color: "bg-muted text-muted-foreground",
          icon: Clock,
        };
    }
  };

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

        {/* Statistics Cards - Single Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i} className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  stat.color.includes("amber") ? "from-amber-400 to-orange-500" :
                  stat.color.includes("green") ? "from-green-400 to-emerald-500" :
                  stat.color.includes("red") ? "from-red-400 to-pink-500" :
                  "from-blue-400 to-indigo-500"
                } opacity-10 group-hover:opacity-20 transition-opacity`}></div>
                <CardContent className="p-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-full ${
                      stat.color.includes("amber") ? "bg-amber-100 text-amber-600" :
                      stat.color.includes("green") ? "bg-green-100 text-green-600" :
                      stat.color.includes("red") ? "bg-red-100 text-red-600" :
                      "bg-blue-100 text-blue-600"
                    }`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className={`text-3xl font-bold ${
                      stat.color.includes("amber") ? "text-amber-600" :
                      stat.color.includes("green") ? "text-green-600" :
                      stat.color.includes("red") ? "text-red-600" :
                      "text-blue-600"
                    }`}>
                      {stat.value}
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    {stat.title}
                  </h3>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Section - Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card className="shadow-lg border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                Évolution des Réservations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <LineChart data={reservationsData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <ChartTooltipContent>
                            <p className="font-medium">{label}</p>
                            <p className="text-sm text-muted-foreground">
                              {payload.map((entry: any, index: number) => (
                                <p key={index} className="capitalize">
                                  {entry.name}: {entry.value}
                                </p>
                              ))}
                            </p>
                          </ChartTooltipContent>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="pending"
                    stroke="hsl(45, 93%, 47%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(45, 93%, 47%)", r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="approved"
                    stroke="hsl(142, 76%, 36%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(142, 76%, 36%)", r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rejected"
                    stroke="hsl(0, 84%, 60%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(0, 84%, 60%)", r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Reservations by Status Chart */}
          <Card className="shadow-lg border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                </div>
                Répartition par Statut
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ChartContainer config={chartConfig}>
                  <PieChart>
                    <Pie
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <ChartTooltipContent>
                              <p className="font-medium">{payload[0].name}</p>
                              <p className="text-sm text-muted-foreground">
                                {payload[0].value} réservations
                              </p>
                            </ChartTooltipContent>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ChartContainer>
              ) : (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Aucune donnée disponible</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Reservations List - Preview */}
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Réservations Récentes</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Aperçu des dernières réservations
                  </p>
                </div>
              </div>
              <Link to="/admin/reservations">
                <Button variant="outline" size="sm" className="gap-2">
                  Voir toutes les réservations
                  <Calendar className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
              >
                Toutes
              </Button>
              <Button
                variant={filter === "pending" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("pending")}
              >
                En attente
              </Button>
              <Button
                variant={filter === "approved" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("approved")}
              >
                Approuvées
              </Button>
              <Button
                variant={filter === "rejected" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("rejected")}
              >
                Rejetées
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {filteredReservations.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune réservation</h3>
                <p className="text-muted-foreground">
                  {filter === "all" && "Aucune réservation trouvée"}
                  {filter === "pending" && "Aucune réservation en attente"}
                  {filter === "approved" && "Aucune réservation approuvée"}
                  {filter === "rejected" && "Aucune réservation rejetée"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.slice(0, 3).map((reservation) => (
                  <Card key={reservation._id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {reservation.user?.firstName?.[0]}{reservation.user?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">
                              {reservation.user?.firstName} {reservation.user?.lastName}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{reservation.location}</span>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span>{new Date(reservation.startDate).toLocaleDateString('fr-FR')}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Badge className={getStatusConfig(reservation.status).color}>
                                {getStatusConfig(reservation.status).label}
                              </Badge>
                              {canSeePhone && (
                                <>
                                  <Phone className="w-4 h-4" />
                                  <span>{reservation.phone}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {reservation.propertyType}
                        </Badge>
                        <span className="text-lg font-bold text-primary">
                          {reservation.price}€
                          <span className="text-sm text-muted-foreground">/nuit</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(reservation._id, "approved")}
                        disabled={reservation.status === "approved"}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Accepter
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(reservation._id, "rejected")}
                        disabled={reservation.status === "rejected"}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Rejeter
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Show more link if there are more than 3 reservations */}
            {filteredReservations.length > 3 && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {filteredReservations.length - 3} autre{filteredReservations.length - 3 > 1 ? 's' : ''} réservation{filteredReservations.length - 3 > 1 ? 's' : ''}
                  </p>
                  <Link to="/admin/reservations">
                    <Button variant="outline" className="gap-2">
                      Voir toutes les réservations ({filteredReservations.length})
                      <Calendar className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reviews Section - Preview */}
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle>Reviews Récentes</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Aperçu des dernières reviews à modérer
                  </p>
                </div>
              </div>
              <Link to="/admin/reviews">
                <Button variant="outline" size="sm" className="gap-2">
                  Voir toutes les reviews
                  <MessageSquare className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Filtres:</span>
              </div>
              <Button
                variant={reviewFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setReviewFilter("all")}
              >
                Toutes
              </Button>
              <Button
                variant={reviewFilter === "pending" ? "default" : "outline"}
                size="sm"
                onClick={() => setReviewFilter("pending")}
              >
                En attente
              </Button>
              <Button
                variant={reviewFilter === "approved" ? "default" : "outline"}
                size="sm"
                onClick={() => setReviewFilter("approved")}
              >
                Approuvées
              </Button>
              <Button
                variant={reviewFilter === "rejected" ? "default" : "outline"}
                size="sm"
                onClick={() => setReviewFilter("rejected")}
              >
                Rejetées
              </Button>
              <Button
                variant={reviewFilter === "reported" ? "default" : "outline"}
                size="sm"
                onClick={() => setReviewFilter("reported")}
              >
                Signalées
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement des reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune review</h3>
                <p className="text-muted-foreground">
                  {reviewFilter === "all" && "Aucune review trouvée"}
                  {reviewFilter === "pending" && "Aucune review en attente"}
                  {reviewFilter === "approved" && "Aucune review approuvée"}
                  {reviewFilter === "rejected" && "Aucune review rejetée"}
                  {reviewFilter === "reported" && "Aucune review signalée"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.slice(0, 3).map((review) => (
                  <Card key={review._id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {review.user?.firstName?.[0] || 'U'}
                              {review.user?.lastName?.[0] || ''}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-semibold">
                              {review.user?.firstName || 'Utilisateur'} {review.user?.lastName || ''}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < (review.rating || 0)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(review.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                          </div>
                        </div>
                        <h5 className="font-medium mb-2">{review.title || "Sans titre"}</h5>
                        <p className="text-muted-foreground mb-4">{review.comment || "Aucun commentaire"}</p>
                        
                        {/* Service Type Badge */}
                        <Badge variant="secondary" className="mb-4">
                          {review.serviceType === "location" && "Location"}
                          {review.serviceType === "service" && "Service"}
                          {review.serviceType === "plateforme" && "Plateforme"}
                          {review.serviceType === "autre" && "Autre"}
                        </Badge>
                        
                        {review.reply && review.reply.author && (
                          <div className="bg-muted/50 rounded-lg p-3 mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-medium">
                                {review.reply.author.firstName} {review.reply.author.lastName}
                              </span>
                              <Badge variant="outline" className="text-xs">Réponse du propriétaire</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{review.reply.text}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Bouton Accepter - visible seulement si le review n'est pas déjà approuvé */}
                      {(review.status === "pending" || !review.status) && (
                        <Button
                          size="sm"
                          onClick={() => handleApproveReview(review._id!)}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Accepter
                        </Button>
                      )}
                      
                      {/* Bouton Rejeter - visible seulement si le review n'est pas déjà rejeté */}
                      {(review.status === "pending" || review.status === "approved") && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectReview(review._id!)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Rejeter
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const replyText = prompt("Répondre à cette review:");
                          if (replyText) {
                            handleReplyToReview(review._id!, replyText);
                          }
                        }}
                      >
                        <Reply className="w-4 h-4 mr-1" />
                        Répondre
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteReview(review._id!)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Supprimer
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Show more link if there are more than 3 reviews */}
            {reviews.length > 3 && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {reviews.length - 3} autre{reviews.length - 3 > 1 ? 's' : ''} review{reviews.length - 3 > 1 ? 's' : ''}
                  </p>
                  <Link to="/admin/reviews">
                    <Button variant="outline" className="gap-2">
                      Voir toutes les reviews ({reviews.length})
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Listings Section - Preview */}
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Package className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <CardTitle>Annonces Récentes</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Aperçu des dernières annonces publiées
                  </p>
                </div>
              </div>
              <Link to="/admin/annonces">
                <Button variant="outline" size="sm" className="gap-2">
                  Voir toutes les annonces
                  <TrendingUp className="w-4 h-4" />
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
                <p className="text-muted-foreground">Aucune annonce trouvée sur la plateforme.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.slice(0, 3).map((listing) => (
                  <Card key={listing._id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                    {/* Image */}
                    <div className="h-48 bg-gradient-to-br from-muted to-muted/50 relative overflow-hidden">
                      {listing.images && listing.images.length > 0 ? (
                        <img 
                          src={listing.images[0]} 
                          alt={listing.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-muted-foreground/50" />
                        </div>
                      )}
                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        <Badge className={
                          listing.status === 'published' ? 'bg-green-500' :
                          listing.status === 'draft' ? 'bg-gray-500' :
                          listing.status === 'rented' ? 'bg-blue-500' :
                          'bg-red-500'
                        }>
                          {listing.status === 'published' ? 'Publiée' :
                           listing.status === 'draft' ? 'Brouillon' :
                           listing.status === 'rented' ? 'Louée' :
                           'Indisponible'}
                        </Badge>
                      </div>
                      {/* Price Badge */}
                      <div className="absolute bottom-3 left-3">
                        <div className="bg-black/80 text-white px-3 py-1 rounded-full text-sm font-bold">
                          {listing.price}€/mois
                        </div>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <CardContent className="p-4">
                      <div className="mb-3">
                        <h3 className="font-semibold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
                          {listing.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <MapPin className="w-4 h-4" />
                          <span className="line-clamp-1">{listing.location}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            {listing.category}
                          </Badge>
                          {listing.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{listing.rating.toFixed(1)}</span>
                              <span className="text-xs text-muted-foreground">({listing.reviewCount || 0})</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Owner Info */}
                      <div className="flex items-center gap-2 mb-4 p-2 bg-muted/50 rounded-lg">
                        <Avatar className="w-6 h-6">
                          <AvatarFallback className="text-xs">
                            {listing.owner?.firstName?.[0]}{listing.owner?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">
                            {listing.owner?.firstName} {listing.owner?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {listing.owner?.email}
                          </p>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex gap-2">
                        <Link to={`/annonce/${listing._id}`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full">
                            Voir
                          </Button>
                        </Link>
                        <Link to={`/annonces/${listing._id}/edit`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full">
                            <Edit className="w-4 h-4 mr-1" />
                            Modifier
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (window.confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
                              apiClient.deleteListing(listing._id)
                                .then(() => setListings(prev => prev.filter(l => l._id !== listing._id)))
                                .catch(error => console.error('Error deleting listing:', error));
                            }
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Show more link if there are more than 3 listings */}
            {listings.length > 3 && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {listings.length - 3} autre{listings.length - 3 > 1 ? 's' : ''} annonce{listings.length - 3 > 1 ? 's' : ''}
                  </p>
                  <Link to="/admin/annonces">
                    <Button variant="outline" className="gap-2">
                      Voir toutes les annonces ({listings.length})
                      <TrendingUp className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;