import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
    import { useAuth } from "@/contexts/AuthContext";
    import { apiClient } from "@/api";

    const MyListings = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("published");

    useEffect(() => {
        const fetchListings = async () => {
        if (!user) return;
        
        try {
            const response = await apiClient.getListings();
            setListings(response.filter(l => l.owner?._id === user?.id) || []);
        } catch (error) {
            console.error("Error fetching listings:", error);
            toast({
            title: "Erreur",
            description: "Impossible de charger vos annonces",
            variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
        };

        fetchListings();
    }, [user, toast]);

    const publishedListings = listings.filter(l => l.isActive !== false);
    const draftListings = listings.filter(l => l.isActive === false);
    const archivedListings = listings.filter(l => l.isArchived === true);

    const handleDeleteListing = async (listingId: string) => {
        if (window.confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) {
        try {
            await apiClient.deleteListing(listingId);
            setListings(prev => prev.filter(l => l._id !== listingId));
            toast({
            title: "Annonce supprimée",
            description: "L'annonce a été supprimée avec succès",
            });
        } catch (error) {
            console.error("Error deleting listing:", error);
            toast({
            title: "Erreur",
            description: "Impossible de supprimer l'annonce",
            variant: "destructive",
            });
        }
        }
    };

    const handleToggleStatus = async (listingId: string, isActive: boolean) => {
        try {
        await apiClient.updateListing(listingId, { isActive } as any);
        setListings(prev => 
            prev.map(l => l._id === listingId ? { ...l, isActive } : l)
        );
        toast({
            title: isActive ? "Annonce publiée" : "Annonce mise en brouillon",
            description: isActive ? "L'annonce est maintenant visible" : "L'annonce est maintenant en brouillon",
        });
        } catch (error) {
        console.error("Error updating listing:", error);
        toast({
            title: "Erreur",
            description: "Impossible de mettre à jour l'annonce",
            variant: "destructive",
        });
        }
    };

    if (loading) {
        return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="container mx-auto px-4 py-8">
            <div className="text-center py-16">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement de vos annonces...</p>
            </div>
            </main>
            <Footer />
        </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
                <h1 className="text-3xl font-bold mb-2 text-foreground">Mes annonces</h1>
                <p className="text-muted-foreground">
                Gérez vos annonces et suivez leurs performances.
                </p>
            </div>
            <Link to="/publier">
                <Button size="lg" className="gap-2">
                <Plus className="w-5 h-5" />
                Nouvelle annonce
                </Button>
            </Link>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-card border rounded-xl shadow-sm">
            <TabsList className="grid w-full grid-cols-3 p-1">
                <TabsTrigger 
                value="published" 
                className="flex items-center gap-2 data-[state=active]:bg-primary text-white data-[state=inactive]:text-muted-foreground hover:text-foreground transition-colors rounded-lg px-4 py-2"
                >
                <Package className="w-4 h-4" />
                <span className="font-medium">Publiées</span>
                <span className="ml-2 bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium">
                    {publishedListings.length}
                </span>
                </TabsTrigger>
                <TabsTrigger 
                value="drafts" 
                className="flex items-center gap-2 data-[state=active]:bg-primary text-white data-[state=inactive]:text-muted-foreground hover:text-foreground transition-colors rounded-lg px-4 py-2"
                >
                <FileEdit className="w-4 h-4" />
                <span className="font-medium">Brouillons</span>
                <span className="ml-2 bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
                    {draftListings.length}
                </span>
                </TabsTrigger>
                <TabsTrigger 
                value="archived" 
                className="flex items-center gap-2 data-[state=active]:bg-primary text-white data-[state=inactive]:text-muted-foreground hover:text-foreground transition-colors rounded-lg px-4 py-2"
                >
                <Archive className="w-4 h-4" />
                <span className="font-medium">Archivées</span>
                <span className="ml-2 bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                    {archivedListings.length}
                </span>
                </TabsTrigger>
            </TabsList>

            <TabsContent value="published" className="mt-6">
                {publishedListings.length === 0 ? (
                <div className="text-center py-16">
                    <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-3 text-foreground">Aucune annonce publiée</h3>
                    <p className="text-muted-foreground mb-6">
                    Vous n'avez pas encore d'annonce publiée.
                    </p>
                    <Link to="/publier">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Créer votre première annonce
                    </Button>
                    </Link>
                </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {publishedListings.map((listing, index) => (
                    <Card 
                        key={listing._id} 
                        className="group overflow-hidden border hover:shadow-md transition-all duration-300"
                        style={{
                        animationDelay: `${index * 50}ms`,
                        animation: 'fadeIn 0.5s ease-out forwards'
                        }}
                    >
                        <div className="aspect-video bg-muted relative">
                        {listing.images && listing.images.length > 0 ? (
                            <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                                e.currentTarget.src = "https://images.unsplash.com/photo-1566073741259-4a960f0e0f3?w=400&h=300&fit=crop";
                            }}
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center">
                            <Package className="w-12 h-12 text-primary/30" />
                            </div>
                        )}
                        
                        <div className="absolute top-3 right-3">
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                            Active
                            </Badge>
                        </div>
                        </div>
                        
                        <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-2 text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-1">
                                {listing.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="w-4 h-4" />
                                <span>{listing.location}</span>
                            </div>
                            </div>
                            <div className="text-xl font-bold text-primary">
                            {listing.price}€
                            <span className="text-sm font-normal text-muted-foreground">/mois</span>
                            </div>
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {listing.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                                {listing.category}
                            </Badge>
                            {listing.rating && (
                                <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                        i < (listing.rating || 0)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                    />
                                ))}
                                <span className="text-sm font-medium text-yellow-400 ml-1">
                                    {listing.rating.toFixed(1)}
                                </span>
                                </div>
                            )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                            <Link to={`/annonces/${listing._id}/edit`}>
                                <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4 mr-1" />
                                Modifier
                                </Button>
                            </Link>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleToggleStatus(listing._id, false)}
                                className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                            >
                                <Archive className="w-4 h-4 mr-1" />
                                Archiver
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => window.open(`/annonces/${listing._id}`, "_blank")}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    Voir l'annonce
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                    className="text-red-600 hover:bg-red-50"
                                    onClick={() => handleDeleteListing(listing._id)}
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Supprimer
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            </div>
                        </div>
                        </CardContent>
                    </Card>
                    ))}
                </div>
                )}
            </TabsContent>

            <TabsContent value="drafts" className="mt-6">
                {draftListings.length === 0 ? (
                <div className="text-center py-16">
                    <FileEdit className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-3 text-foreground">Aucun brouillon</h3>
                    <p className="text-muted-foreground">
                    Vous n'avez pas de brouillon en cours.
                    </p>
                </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {draftListings.map((listing, index) => (
                    <Card 
                        key={listing._id} 
                        className="group overflow-hidden border hover:shadow-md transition-all duration-300 opacity-75"
                        style={{
                        animationDelay: `${index * 50}ms`,
                        animation: 'fadeIn 0.5s ease-out forwards'
                        }}
                    >
                        <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-2 text-foreground line-clamp-1">
                                {listing.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="w-4 h-4" />
                                <span>{listing.location}</span>
                            </div>
                            </div>
                            <div className="text-xl font-bold text-primary">
                            {listing.price}€
                            <span className="text-sm font-normal text-muted-foreground">/mois</span>
                            </div>
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {listing.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                            <Link to={`/annonces/${listing._id}/edit`}>
                            <Button size="sm">
                                <Edit className="w-4 h-4 mr-1" />
                                Continuer l'édition
                            </Button>
                            </Link>
                            <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteListing(listing._id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Supprimer
                            </Button>
                        </div>
                        </CardContent>
                    </Card>
                    ))}
                </div>
                )}
            </TabsContent>

            <TabsContent value="archived" className="mt-6">
                {archivedListings.length === 0 ? (
                <div className="text-center py-16">
                    <Archive className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-3 text-foreground">Aucune annonce archivée</h3>
                    <p className="text-muted-foreground">
                    Vous n'avez pas d'annonce archivée.
                    </p>
                </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {archivedListings.map((listing, index) => (
                    <Card 
                        key={listing._id} 
                        className="group overflow-hidden border hover:shadow-md transition-all duration-300 opacity-50"
                        style={{
                        animationDelay: `${index * 50}ms`,
                        animation: 'fadeIn 0.5s ease-out forwards'
                        }}
                    >
                        <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-2 text-muted-foreground line-clamp-1">
                                {listing.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="w-4 h-4" />
                                <span>{listing.location}</span>
                            </div>
                            </div>
                            <div className="text-xl font-bold text-muted-foreground">
                            {listing.price}€
                            <span className="text-sm font-normal text-muted-foreground">/mois</span>
                            </div>
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {listing.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                                {listing.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                                Archivée
                            </Badge>
                            </div>
                            
                            <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteListing(listing._id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Supprimer définitivement
                            </Button>
                        </div>
                        </CardContent>
                    </Card>
                    ))}
                </div>
                )}
            </TabsContent>
            </Tabs>
        </main>
        <Footer />
        </div>
    );
};

export default MyListings;