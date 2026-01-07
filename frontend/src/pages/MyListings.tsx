import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Archive,
  Star,
  MapPin,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  FileEdit,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const listingsData = [
  {
    id: 1,
    title: "Perceuse Bosch Professional",
    price: 15,
    location: "Paris 11ème",
    rating: 4.9,
    reviews: 47,
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400",
    category: "Bricolage",
    status: "published",
    views: 234,
    rentals: 12,
  },
  {
    id: 2,
    title: "Tente 4 personnes Quechua",
    price: 25,
    location: "Marseille",
    rating: 4.7,
    reviews: 31,
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400",
    category: "Camping",
    status: "published",
    views: 156,
    rentals: 8,
  },
  {
    id: 3,
    title: "Canon EOS R5 - Kit complet",
    price: 75,
    location: "Lyon 3ème",
    rating: 0,
    reviews: 0,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
    category: "Photo & Vidéo",
    status: "pending",
    views: 0,
    rentals: 0,
  },
  {
    id: 4,
    title: "Robot pâtissier KitchenAid",
    price: 20,
    location: "Nantes",
    rating: 0,
    reviews: 0,
    image: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=400",
    category: "Cuisine",
    status: "draft",
    views: 0,
    rentals: 0,
  },
];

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
    case "draft":
      return {
        label: "Brouillon",
        color: "bg-muted text-muted-foreground",
        icon: FileEdit,
      };
    case "archived":
      return {
        label: "Archivée",
        color: "bg-muted text-muted-foreground",
        icon: Archive,
      };
    case "rejected":
      return {
        label: "Refusée",
        color: "bg-destructive/10 text-destructive",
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

const ListingCard = ({ listing }: { listing: typeof listingsData[0] }) => {
  const { toast } = useToast();
  const statusConfig = getStatusConfig(listing.status);
  const StatusIcon = statusConfig.icon;

  const handleDelete = () => {
    toast({
      title: "Annonce supprimée",
      description: "L'annonce a été supprimée avec succès.",
    });
  };

  const handleArchive = () => {
    toast({
      title: "Annonce archivée",
      description: "L'annonce a été archivée.",
    });
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        <div className="sm:w-48 flex-shrink-0">
          <div className="aspect-[4/3] sm:h-full relative">
            <img
              src={listing.image}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            <Badge className={`absolute top-3 left-3 ${statusConfig.color}`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-foreground mb-2">
                {listing.title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3">
                <Badge variant="secondary">{listing.category}</Badge>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {listing.location}
                </div>
                {listing.reviews > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {listing.rating} ({listing.reviews} avis)
                  </div>
                )}
              </div>
              {listing.status === "published" && (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Eye className="w-4 h-4" />
                    {listing.views} vues
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Package className="w-4 h-4" />
                    {listing.rentals} locations
                  </div>
                </div>
              )}
              {listing.status === "pending" && (
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  En attente de validation par notre équipe
                </p>
              )}
            </div>

            {/* Price & Actions */}
            <div className="flex flex-col items-end gap-3">
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">
                  {listing.price}€
                </div>
                <div className="text-sm text-muted-foreground">par jour</div>
              </div>
              <div className="flex items-center gap-2">
                <Link to={`/annonce/${listing.id}`}>
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-1" />
                    Voir
                  </Button>
                </Link>
                <Link to={`/annonce/${listing.id}`}>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    Modifier
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleArchive}>
                      <Archive className="w-4 h-4 mr-2" />
                      Archiver
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={handleDelete}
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
      </div>
    </div>
  );
};

const MyListings = () => {
  const publishedListings = listingsData.filter(
    (l) => l.status === "published"
  );
  const pendingListings = listingsData.filter((l) => l.status === "pending");
  const draftListings = listingsData.filter((l) => l.status === "draft");

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Mes annonces
            </h1>
            <p className="text-muted-foreground">
              {listingsData.length} annonce{listingsData.length > 1 ? "s" : ""}{" "}
              au total
            </p>
          </div>
          <Link to="/publier">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle annonce
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">
              Toutes ({listingsData.length})
            </TabsTrigger>
            <TabsTrigger value="published">
              Publiées ({publishedListings.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              En attente ({pendingListings.length})
            </TabsTrigger>
            <TabsTrigger value="draft">
              Brouillons ({draftListings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {listingsData.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
                  <Package className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-2">
                  Aucune annonce pour le moment
                </h2>
                <p className="text-muted-foreground mb-6">
                  Publiez votre première annonce et commencez à gagner de
                  l'argent
                </p>
                <Link to="/publier">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Créer une annonce
                  </Button>
                </Link>
              </div>
            ) : (
              listingsData.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))
            )}
          </TabsContent>

          <TabsContent value="published" className="space-y-4">
            {publishedListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {pendingListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </TabsContent>

          <TabsContent value="draft" className="space-y-4">
            {draftListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default MyListings;
