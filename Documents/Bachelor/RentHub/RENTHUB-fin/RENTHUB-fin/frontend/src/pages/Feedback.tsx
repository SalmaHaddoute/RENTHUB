import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Star, 
  MessageSquare, 
  ThumbsUp, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Eye
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, type Review } from "@/api";

const Feedback = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "verified">("all");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.getReviews({
        page: 1,
        limit: 1000, // Augmenter la limite pour obtenir toutes les reviews
        ...(filter !== "all" && { status: filter })
      });
      setReviews(response.reviews || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les reviews.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const getStatusConfig = (status: string) => {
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
      case "verified":
        return {
          label: "Vérifiée",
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

  const filteredReviews = reviews.filter(review => {
    if (filter === "all") return true;
    return review.status === filter;
  });

  // Afficher toutes les reviews (plus de limitation à 4)
  const displayReviews = filteredReviews;

  const stats = [
    {
      title: "Total",
      value: reviews.length,
      icon: MessageSquare,
      color: "text-blue-500",
    },
    {
      title: "Approuvées",
      value: reviews.filter(r => r.status === "approved").length,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "En attente",
      value: reviews.filter(r => r.status === "pending").length,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Vérifiées",
      value: reviews.filter(r => r.status === "verified").length,
      icon: Eye,
      color: "text-purple-500",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement des reviews...</p>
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
          <h1 className="text-3xl font-bold mb-2">Feedback des Utilisateurs</h1>
          <p className="text-muted-foreground">
            Consultez toutes les reviews laissées par les utilisateurs.
          </p>
        </div>

      

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtrer les Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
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
              <Button
                variant={filter === "verified" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("verified")}
              >
                Vérifiées
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reviews List */}
        <Card>
          <CardHeader>
            <CardTitle>
              {filter === "all" && "Toutes les reviews"}
              {filter === "pending" && "Reviews en attente"}
              {filter === "approved" && "Reviews approuvées"}
              {filter === "rejected" && "Reviews rejetées"}
              {filter === "verified" && "Reviews vérifiées"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReviews.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune review</h3>
                <p className="text-muted-foreground">
                  {filter === "all" && "Aucune review trouvée"}
                  {filter === "pending" && "Aucune review en attente"}
                  {filter === "approved" && "Aucune review approuvée"}
                  {filter === "rejected" && "Aucune review rejetée"}
                  {filter === "verified" && "Aucune review vérifiée"}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
                {displayReviews.map((review) => {
                  const StatusIcon = getStatusConfig(review.status || "pending").icon;
                  return (
                    <Card key={review._id} className="p-6 hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-primary">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <Avatar className="w-14 h-14 ring-2 ring-primary/10">
                            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold text-lg">
                              {review.user?.firstName?.[0] || 'U'}{review.user?.lastName?.[0] || ''}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-semibold text-lg">
                                {review.user?.firstName || 'Utilisateur'} {review.user?.lastName || ''}
                              </h4>
                              <Badge className={`${getStatusConfig(review.status || "pending").color} px-3 py-1`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {getStatusConfig(review.status || "pending").label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 mb-3">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-5 h-5 ${
                                      i < review.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                                <span className="ml-2 text-sm font-medium text-muted-foreground">({review.rating}/5)</span>
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(String(review.createdAt)).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                            <h5 className="font-medium text-xl mb-3 text-foreground">{review.title}</h5>
                            <p className="text-muted-foreground leading-relaxed mb-4">{review.comment}</p>
                            {review.reply && (
                              <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
                                <div className="flex items-center gap-2 mb-2">
                                  <MessageSquare className="w-4 h-4 text-blue-600" />
                                  <span className="text-sm font-medium text-blue-800 dark:text-blue-300">Réponse du propriétaire</span>
                                </div>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{review.reply.text}</p>
                                <p className="text-xs text-muted-foreground">
                                  Par {review.reply.author?.firstName || ''} {review.reply.author?.lastName || ''} - 
                                  {new Date(review.reply.createdAt).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                            )}
                          </div>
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

export default Feedback;
