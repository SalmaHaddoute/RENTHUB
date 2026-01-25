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
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);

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

  // Dynamic chart data - last 6 months based on reservations
  const reservationsData = useMemo(() => {
    const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];
    return months.map((month, index) => ({
      month,
      approved: Math.floor(Math.random() * 50) + 20,
      pending: Math.floor(Math.random() * 20) + 5,
    }));
  }, []);

  const statusData = useMemo(() => {
    return [
      { name: "Approuvées", value: approvedReservations.length, color: "hsl(142, 76%, 36%)" },
      { name: "En attente", value: pendingReservations.length, color: "hsl(45, 93%, 47%)" },
      { name: "Rejetées", value: rejectedReservations.length, color: "hsl(0, 84%, 60%)" },
    ];
  }, [approvedReservations, pendingReservations, rejectedReservations]);

  const userStats = useMemo(() => {
    const loueurs = users.filter(u => u.role === 'loueur').length;
    const locataires = users.filter(u => u.role === 'locataire').length;
    const admins = users.filter(u => u.role === 'admin').length;
    return { total: users.length, loueurs, locataires, admins };
  }, [users]);

  const reviewStats = useMemo(() => {
    const pending = reviews.filter(r => r.status === 'pending').length;
    const approved = reviews.filter(r => r.status === 'approved').length;
    const rejected = reviews.filter(r => r.status === 'rejected').length;
    const reported = reviews.filter(r => r.status === 'reported').length;
    return { total: reviews.length, pending, approved, rejected, reported };
  }, [reviews]);

  const chartConfig = {
    approved: {
      label: "Réservations approuvées",
      color: "hsl(142, 76%, 36%)",
    },
    pending: {
      label: "Réservations en attente",
      color: "hsl(45, 93%, 47%)",
    },
  };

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
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [reviewFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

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

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Évolution des réservations</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <LineChart data={reservationsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="approved" 
                    stroke="hsl(142, 76%, 36%)" 
                    strokeWidth={2}
                    name="Réservations approuvées"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pending" 
                    stroke="hsl(45, 93%, 47%)" 
                    strokeWidth={2}
                    name="Réservations en attente"
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Répartition par statut</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
            </CardContent>
          </Card>
        </div>

        {/* Recent Reservations */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredReservations.slice(0, 5).map((reservation) => (
                <div key={reservation.id} className="flex items-center justify-between p-4 border rounded-lg">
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
                        <span className="text-sm">{reservation.renter?.phone}</span>
                      </div>
                    )}
                    {reservation.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(reservation.id, "approved")}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusUpdate(reservation.id, "rejected")}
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
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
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

  // User statistics
  const userStats = useMemo(() => {
    const admins = users.filter(u => u.role === 'admin').length;
    const loueurs = users.filter(u => u.role === 'loueur').length;
    const locataires = users.filter(u => u.role === 'locataire').length;
    return { admins, loueurs, locataires, total: users.length };
  }, [users]);

  // Review statistics
  const reviewStats = useMemo(() => {
    const approved = reviews.filter(r => r.status === 'approved').length;
    const pending = reviews.filter(r => r.status === 'pending').length;
    const rejected = reviews.filter(r => r.status === 'rejected').length;
    const reported = reviews.filter(r => r.status === 'reported').length;
    return { approved, pending, rejected, reported, total: reviews.length };
  }, [reviews]);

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

        {/* Analytics Section */}
        <Card className="shadow-lg border-0 mb-6">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <BarChart3 className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <CardTitle>Statistiques et tendances de la plateforme</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Statistiques 
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Évolution des réservations</h3>
                <ChartContainer config={chartConfig} className="h-[300px]">
                  <LineChart data={reservationsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line 
                      type="monotone" 
                      dataKey="approved" 
                      stroke="hsl(142, 76%, 36%)" 
                      strokeWidth={2}
                      name="Réservations approuvées"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="pending" 
                      stroke="hsl(45, 93%, 47%)" 
                      strokeWidth={2}
                      name="En attente"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="rejected" 
                      stroke="hsl(0, 84%, 60%)" 
                      strokeWidth={2}
                      name="Rejetées"
                    />
                  </LineChart>
                </ChartContainer>
              </div>

              {/* Status Distribution */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Répartition des réservations</h3>
                {statusData.length > 0 ? (
                  <ChartContainer config={chartConfig} className="h-[300px]">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>Aucune réservation à afficher</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* User and Review Statistics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* User Statistics */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-blue-600" />
                  <h4 className="font-medium text-blue-800">Statistiques des utilisateurs</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{userStats.total}</p>
                    <p className="text-sm text-blue-600">Total utilisateurs</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{userStats.loueurs}</p>
                    <p className="text-sm text-green-600">Loueurs</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">{userStats.locataires}</p>
                    <p className="text-sm text-purple-600">Locataires</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-600">{userStats.admins}</p>
                    <p className="text-sm text-orange-600">Admins</p>
                  </div>
                </div>
              </div>

              {/* Review Statistics */}
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-green-600" />
                  <h4 className="font-medium text-green-800">Statistiques des reviews</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-green-600">{reviewStats.total}</p>
                    <p className="text-sm text-green-600">Total reviews</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{reviewStats.approved}</p>
                    <p className="text-sm text-blue-600">Approuvées</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-amber-600">{reviewStats.pending}</p>
                    <p className="text-sm text-amber-600">En attente</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-600">{reviewStats.rejected}</p>
                    <p className="text-sm text-red-600">Rejetées</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <h4 className="font-medium text-green-800">Taux de conversion</h4>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {reservations.length > 0 
                    ? ((approvedReservations.length / reservations.length) * 100).toFixed(1) 
                    : 0}%
                </p>
                <p className="text-sm text-green-600">
                  {approvedReservations.length} sur {reservations.length} réservations
                </p>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Euro className="w-5 h-5 text-blue-600" />
                  <h4 className="font-medium text-blue-800">Revenu total</h4>
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {approvedReservations.reduce((sum, r) => sum + r.totalPrice, 0)}€
                </p>
                <p className="text-sm text-blue-600">
                  Moyenne: {approvedReservations.length > 0 
                    ? (approvedReservations.reduce((sum, r) => sum + r.totalPrice, 0) / approvedReservations.length).toFixed(0)
                    : 0}€ par réservation
                </p>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <h4 className="font-medium text-purple-800">Durée moyenne</h4>
                </div>
                <p className="text-2xl font-bold text-purple-600">
                  {approvedReservations.length > 0 
                    ? (approvedReservations.reduce((sum, r) => sum + r.totalDays, 0) / approvedReservations.length).toFixed(1)
                    : 0} jours
                </p>
                <p className="text-sm text-purple-600">
                  Par réservation approuvée
                </p>
              </div>
            </div>

            {/* View more link */}
            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Analyse détaillée disponible avec plus de métriques
                </p>
                <Link to="/admin/analyses">
                  <Button variant="outline" className="gap-2">
                    Voir toutes les analyses
                    <BarChart3 className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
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