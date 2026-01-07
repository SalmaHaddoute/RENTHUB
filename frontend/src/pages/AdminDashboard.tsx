import { useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
} from "lucide-react";
import { useReservations, type ReservationStatus } from "@/contexts/ReservationContext";
import { useToast } from "@/hooks/use-toast";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts";

const AdminDashboard = () => {
  const { reservations, updateReservationStatus } = useReservations();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const pendingReservations = reservations.filter((r) => r.status === "pending");
  const approvedReservations = reservations.filter((r) => r.status === "approved");
  const rejectedReservations = reservations.filter((r) => r.status === "rejected");
  const completedReservations = reservations.filter((r) => r.status === "completed");

  const filteredReservations =
    filter === "all"
      ? reservations
      : reservations.filter((r) => r.status === filter);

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
          {/* Reservations Trend Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Évolution des réservations
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <LineChart data={reservationsData}>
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
                    dataKey="pending" 
                    stroke="hsl(45, 93%, 47%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(45, 93%, 47%)", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="approved" 
                    stroke="hsl(142, 76%, 36%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(142, 76%, 36%)", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rejected" 
                    stroke="hsl(0, 84%, 60%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(0, 84%, 60%)", r: 4 }}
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

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            Toutes ({reservations.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === "pending"
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            En attente ({pendingReservations.length})
          </button>
          <button
            onClick={() => setFilter("approved")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === "approved"
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            Approuvées ({approvedReservations.length})
          </button>
          <button
            onClick={() => setFilter("rejected")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === "rejected"
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            Rejetées ({rejectedReservations.length})
          </button>
        </div>

        {/* Reservations List */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReservations.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Aucune réservation {filter !== "all" && `avec le statut "${filter}"`}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((reservation) => {
                  const statusConfig = getStatusConfig(reservation.status);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <div
                      key={reservation._id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-border rounded-xl hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {reservation.renter?.firstName?.[0] || reservation.renter?.lastName?.[0] || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">
                              {reservation.listing?.title || 'Annonce inconnue'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Par {`${reservation.renter?.firstName || ''} ${reservation.renter?.lastName || ''}`.trim() || 'Utilisateur inconnu'}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground ml-13">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(reservation.startDate).toLocaleDateString("fr-FR")} -{" "}
                              {new Date(reservation.endDate).toLocaleDateString("fr-FR")}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Euro className="w-4 h-4" />
                            <span>{reservation.totalPrice}€</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm ml-13 mt-2">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-lg">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Propriétaire</p>
                              <p className="font-semibold text-foreground">{'Non disponible'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-lg">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Locataire</p>
                              <p className="font-semibold text-foreground">{reservation.renter?.phoneNumber || "Non renseigné"}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={statusConfig.color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                        {reservation.status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() =>
                                handleStatusUpdate(reservation._id, "approved")
                              }
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approuver
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() =>
                                handleStatusUpdate(reservation._id, "rejected")
                              }
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Rejeter
                            </Button>
                          </div>
                        )}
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

export default AdminDashboard;
