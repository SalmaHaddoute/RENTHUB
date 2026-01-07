import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Package,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  MapPin,
  Euro,
  User,
  Calendar,
  MoreVertical,
  Trash2,
  Edit,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

type ListingStatus = "published" | "pending" | "rejected" | "unavailable" | "draft";
type Listing = {
  _id: string;
  title: string;
  price: number;
  location: string;
  category: string;
  owner: { firstName: string; lastName: string; email: string } | null;
  status: ListingStatus;
  createdAt: string;
  images?: string[];
};

const getStatusConfig = (status: string) => {
  switch (status) {
    case "published":
      return {
        label: "Publiée",
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
        icon: CheckCircle,
      };
    case "pending":
      return {
        label: "En attente",
        color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
        icon: Clock,
      };
    case "rejected":
      return {
        label: "Refusée",
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        icon: XCircle,
      };
    default:
      return {
        label: status,
        color: "bg-muted text-muted-foreground",
        icon: Package,
      };
  }
};

const AdminListings = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/listings");
        const data = await res.json();
        setListings(data);
      } catch (e) {
        toast({ title: "Erreur", description: "Impossible de charger les annonces" });
      }
    };
    fetchListings();
  }, []);

  const filteredListings = listings.filter((listing) => {
    const matchesSearch =
      !searchQuery ||
      listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (listing.owner &&
        `${listing.owner.firstName} ${listing.owner.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())) ||
      listing.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || listing.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      title: "Total annonces",
      value: listings.length.toString(),
      icon: Package,
      color: "text-blue-500",
    },
    {
      title: "Publiées",
      value: listings.filter((l) => l.status === "published").length.toString(),
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "En attente",
      value: listings.filter((l) => l.status === "pending").length.toString(),
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Refusées",
      value: listings.filter((l) => l.status === "rejected").length.toString(),
      icon: XCircle,
      color: "text-red-500",
    },
  ];

  const handleApprove = async (listingId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/listings/${listingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({ status: "published" }),
      });
      if (res.ok) {
        setListings((prev) => prev.map((l) => (l._id === listingId ? { ...l, status: "published" } : l)));
        toast({ title: "Annonce approuvée", description: "L'annonce a été approuvée et publiée." });
      } else {
        const data = await res.json();
        toast({ title: "Erreur", description: data.message || "Action impossible" });
      }
    } catch {
      toast({ title: "Erreur réseau", description: "Veuillez réessayer" });
    }
  };

  const handleReject = async (listingId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/listings/${listingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
        body: JSON.stringify({ status: "rejected" }),
      });
      if (res.ok) {
        setListings((prev) => prev.map((l) => (l._id === listingId ? { ...l, status: "rejected" } : l)));
        toast({ title: "Annonce rejetée", description: "L'annonce a été rejetée." });
      } else {
        const data = await res.json();
        toast({ title: "Erreur", description: data.message || "Action impossible" });
      }
    } catch {
      toast({ title: "Erreur réseau", description: "Veuillez réessayer" });
    }
  };

  const handleDelete = async (listingId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/listings/${listingId}`, {
        method: "DELETE",
        headers: {
          Authorization: user?.token ? `Bearer ${user.token}` : "",
        },
      });
      if (res.ok) {
        setListings((prev) => prev.filter((l) => l._id !== listingId));
        toast({ title: "Annonce supprimée", description: "L'annonce a été supprimée avec succès." });
      } else {
        const data = await res.json();
        toast({ title: "Erreur", description: data.message || "Suppression impossible" });
      }
    } catch {
      toast({ title: "Erreur réseau", description: "Veuillez réessayer" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gestion des Annonces</h1>
          <p className="text-muted-foreground">
            Gérez toutes les annonces de la plateforme.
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
                  placeholder="Rechercher une annonce..."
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
                  variant={statusFilter === "published" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("published")}
                >
                  Publiées
                </Button>
                <Button
                  variant={statusFilter === "pending" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("pending")}
                >
                  En attente
                </Button>
                <Button
                  variant={statusFilter === "rejected" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("rejected")}
                >
                  Refusées
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Listings List */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des annonces ({filteredListings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredListings.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune annonce trouvée</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredListings.map((listing) => {
                  const statusConfig = getStatusConfig(listing.status);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <div
                      key={listing._id}
                      className="flex flex-col sm:flex-row gap-4 p-4 border border-border rounded-xl hover:bg-accent/50 transition-colors"
                    >
                      <div className="sm:w-32 flex-shrink-0">
                        <div className="aspect-[4/3] rounded-lg overflow-hidden">
                          <img
                            src={listing.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-lg">{listing.title}</h3>
                              <Badge className={statusConfig.color}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {statusConfig.label}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-2">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {listing.location}
                              </div>
                              <Badge variant="secondary">{listing.category}</Badge>
                              <div className="flex items-center gap-1">
                                <Euro className="w-4 h-4" />
                                <span className="font-semibold">{listing.price}€/jour</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                              <div className="flex items-center gap-1">
                                <User className="w-4 h-4" />
                                {listing.owner ? `${listing.owner.firstName} ${listing.owner.lastName}` : "—"}
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                Créée le {new Date(listing.createdAt).toLocaleDateString("fr-FR")}
                              </div>
                            </div>
                            
                          </div>
                          <div className="flex items-center gap-2">
                            {listing.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                  onClick={() => handleApprove(listing._id)}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approuver
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => handleReject(listing._id)}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Rejeter
                                </Button>
                              </>
                            )}
                            <Link to={`/annonce/${listing._id}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-1" />
                                Voir
                              </Button>
                            </Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Modifier
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(listing._id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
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

export default AdminListings;
