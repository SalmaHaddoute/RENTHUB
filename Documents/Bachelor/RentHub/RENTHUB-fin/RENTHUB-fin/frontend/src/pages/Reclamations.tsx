import { useState, useEffect, useCallback } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    MessageSquare, 
    AlertTriangle, 
    CheckCircle, 
    XCircle, 
    Star,
    Eye,
    Bell,
    Clock,
    Flag
    } from "lucide-react";
    import { useToast } from "@/hooks/use-toast";
    import { useAuth } from "@/contexts/AuthContext";
    import { apiClient, type Complaint } from "@/api";

    const Reclamations = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"all" | "unread" | "read" | "verified" | "pending" | "resolved">("all");

    const fetchComplaints = useCallback(async () => {
        try {
        setLoading(true);
        const response = await apiClient.getUserComplaints();
        setComplaints(response.complaints || []);
        } catch (error) {
        console.error("Error fetching complaints:", error);
        toast({
            title: "Erreur",
            description: "Impossible de charger les réclamations.",
            variant: "destructive",
        });
        } finally {
        setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchComplaints();
    }, [fetchComplaints]);

    const markAsRead = async (complaintId: string) => {
        try {
        await apiClient.markComplaintAsRead(complaintId);
        setComplaints(prev => 
            prev.map(complaint => 
            complaint._id === complaintId ? { ...complaint, read: true, status: 'read' as const } : complaint
            )
        );
        toast({
            title: "Réclamation marquée comme lue",
            description: "La réclamation a été marquée comme lue.",
        });
        } catch (error) {
        console.error("Error marking complaint as read:", error);
        toast({
            title: "Erreur",
            description: "Impossible de marquer la réclamation comme lue.",
            variant: "destructive",
        });
        }
    };

    const markAsVerified = async (complaintId: string) => {
        try {
        // TODO: Implémenter l'endpoint backend pour marquer comme vérifié
        // await apiClient.markComplaintAsVerified(complaintId);
        setComplaints(prev => 
            prev.map(complaint => 
            complaint._id === complaintId ? { ...complaint, status: 'verified' as const } : complaint
            )
        );
        toast({
            title: "Réclamation vérifiée",
            description: "La réclamation a été marquée comme vérifiée et jugée légitime.",
        });
        } catch (error) {
        console.error("Error marking complaint as verified:", error);
        toast({
            title: "Erreur",
            description: "Impossible de marquer la réclamation comme vérifiée.",
            variant: "destructive",
        });
        }
    };

    const markAsResolved = async (complaintId: string) => {
        try {
        // Appel API pour marquer comme résolu (à implémenter dans le backend)
        await apiClient.markComplaintAsResolved(complaintId);
        setComplaints(prev => 
            prev.map(complaint => 
            complaint._id === complaintId ? { ...complaint, status: 'resolved' as const } : complaint
            )
        );
        toast({
            title: "Réclamation marquée comme résolue",
            description: "La réclamation a été marquée comme résolue.",
        });
        } catch (error) {
        console.error("Error marking complaint as resolved:", error);
        toast({
            title: "Erreur",
            description: "Impossible de marquer la réclamation comme résolue.",
            variant: "destructive",
        });
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
        case "unread":
        case "pending":
            return {
            label: status === "unread" ? "Non lu" : "En attente",
            color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
            icon: Bell,
            };
        case "read":
            return {
            label: "Lu",
            color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
            icon: CheckCircle,
            };
        case "verified":
            return {
            label: "Vérifié",
            color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
            icon: Eye,
            };
        case "resolved":
            return {
            label: "Résolu",
            color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
            icon: CheckCircle,
            };
        default:
            return {
            label: status,
            color: "bg-muted text-muted-foreground",
            icon: Clock,
            };
        }
    };

    const getComplaintTypeLabel = (type: string) => {
        switch (type) {
            case "contenu_inapproprie":
                return "Contenu inapproprié";
            case "publicité":
                return "Publicité / Advertising";
            case "spam":
                return "Spam";
            case "autre_motif":
                return "Autre motif";
            default:
                return type;
        }
    };

    const filteredComplaints = complaints.filter(complaint => {
        if (filter === "all") return true;
        if (filter === "unread") return !complaint.read;
        if (filter === "read") return complaint.read;
        if (filter === "verified") return complaint.status === "verified";
        if (filter === "pending") return complaint.status === "pending";
        if (filter === "resolved") return complaint.status === "resolved";
        return true;
    });

    const stats = [
        {
        title: "Non lus",
        value: complaints.filter(c => !c.read).length,
        icon: Bell,
        color: "text-amber-500",
        },
        {
        title: "Lus",
        value: complaints.filter(c => c.read).length,
        icon: CheckCircle,
        color: "text-green-500",
        },
        {
        title: "Vérifiés",
        value: complaints.filter(c => c.status === "verified").length,
        icon: Eye,
        color: "text-purple-500",
        },
        {
        title: "En attente",
        value: complaints.filter(c => c.status === "pending").length,
        icon: Clock,
        color: "text-blue-500",
        },
        {
        title: "Total",
        value: complaints.length,
        icon: MessageSquare,
        color: "text-gray-500",
        },
    ];

    if (loading) {
        return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="container mx-auto px-4 py-8">
            <div className="text-center py-16">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement des messages...</p>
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
            <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Réclamations</h1>
            <p className="text-muted-foreground">
                Consultez les réclamations envoyées par l'administration concernant vos reviews.
            </p>
            </div>

        
            {/* Filters */}
            <div className="flex gap-2 mb-6">
            <Button
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
            >
                Tous
            </Button>
            <Button
                variant={filter === "unread" ? "default" : "outline"}
                onClick={() => setFilter("unread")}
            >
                Non lus
            </Button>
            <Button
                variant={filter === "read" ? "default" : "outline"}
                onClick={() => setFilter("read")}
            >
                Lus
            </Button>
            <Button
                variant={filter === "pending" ? "default" : "outline"}
                onClick={() => setFilter("pending")}
            >
                En attente
            </Button>
            <Button
                variant={filter === "verified" ? "default" : "outline"}
                onClick={() => setFilter("verified")}
            >
                Vérifiés
            </Button>
            <Button
                variant={filter === "resolved" ? "default" : "outline"}
                onClick={() => setFilter("resolved")}
            >
                Résolus
            </Button>
            </div>

            {/* Complaints List */}
            <Card>
            <CardHeader>
                <CardTitle>
                {filter === "all" && "Toutes les réclamations"}
                {filter === "unread" && "Réclamations non lues"}
                {filter === "read" && "Réclamations lues"}
                {filter === "verified" && "Réclamations vérifiées"}
                {filter === "pending" && "Réclamations en attente"}
                {filter === "resolved" && "Réclamations résolues"}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {filteredComplaints.length === 0 ? (
                <div className="text-center py-12">
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                    {filter === "all" && "Aucune réclamation"}
                    {filter === "unread" && "Aucune réclamation non lue"}
                    {filter === "read" && "Aucune réclamation lue"}
                    {filter === "verified" && "Aucune réclamation vérifiée"}
                    {filter === "pending" && "Aucune réclamation en attente"}
                    {filter === "resolved" && "Aucune réclamation résolue"}
                    </h3>
                    <p className="text-muted-foreground">
                    {filter === "all" && "Vous n'avez reçu aucune réclamation pour le moment."}
                    {filter === "unread" && "Vous avez lu toutes les réclamations."}
                    {filter === "read" && "Vous n'avez pas encore lu de réclamation."}
                    {filter === "verified" && "Aucune réclamation n'a été vérifiée pour le moment."}
                    {filter === "pending" && "Aucune réclamation en attente."}
                    {filter === "resolved" && "Aucune réclamation résolue."}
                    </p>
                </div>
                ) : (
                <div className="space-y-6">
                    {filteredComplaints.map((complaint) => {
                    const StatusIcon = getStatusConfig(complaint.status).icon;
                    return (
                        <Card key={complaint._id} className="p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-4">
                            <Avatar className="w-12 h-12">
                                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                AD
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">Administration</h4>
                                <Badge className={getStatusConfig(complaint.status).color}>
                                    <StatusIcon className="w-3 h-3 mr-1" />
                                    {getStatusConfig(complaint.status).label}
                                </Badge>
                                </div>
                                <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm text-muted-foreground">
                                    {new Date(complaint.createdAt).toLocaleDateString('fr-FR')}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                    {getComplaintTypeLabel(complaint.type)}
                                </Badge>
                                {complaint.admin && (
                                    <span className="text-sm text-muted-foreground">
                                    Par {complaint.admin.firstName} {complaint.admin.lastName}
                                    </span>
                                )}
                                </div>
                                <h5 className="font-medium text-lg mb-2">{complaint.title}</h5>
                                <p className="text-muted-foreground mb-4">{complaint.message}</p>
                                
                                {complaint.reviewDetails && (
                                <div className="bg-muted p-4 rounded-lg mb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                    <Star className="w-4 h-4 text-yellow-400" />
                                    <span className="text-sm font-medium">Review concernée</span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                    <div className="flex items-center">
                                        {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${
                                            i < (complaint.reviewDetails.rating || 0)
                                                ? "fill-yellow-400 text-yellow-400"
                                                : "text-gray-300"
                                            }`}
                                        />
                                        ))}
                                        <span className="ml-1 text-sm font-medium">{complaint.reviewDetails.rating}</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        Par {complaint.reviewDetails.user.firstName} {complaint.reviewDetails.user.lastName}
                                    </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground italic mb-2">
                                    "{complaint.reviewDetails.comment}"
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                    Annonce: {complaint.reviewDetails.listing.title}
                                    </p>
                                </div>
                                )}
                            </div>
                            </div>
                            <div className="flex items-center gap-2">
                            {!complaint.read && (
                                <Button
                                size="sm"
                                onClick={() => markAsRead(complaint._id)}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
                                >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Marquer comme lu
                                </Button>
                            )}
                            {complaint.status !== 'verified' && complaint.status !== 'resolved' && (
                                <Button
                                size="sm"
                                onClick={() => markAsVerified(complaint._id)}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
                                >
                                    <Eye className="w-4 h-4 mr-1" />
                                    Marquer comme vérifié
                                </Button>
                            )}
                            {complaint.status !== 'resolved' && (
                                <Button
                                size="sm"
                                onClick={() => markAsResolved(complaint._id)}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
                                >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Résolu
                                </Button>
                            )}
                            </div>
                        </div>
                        </Card>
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

export default Reclamations;
