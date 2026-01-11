import { useState, useEffect, useCallback } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Star, ThumbsUp, MessageSquare, Plus, Filter, CheckCircle, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, type Review } from "@/api";
import { useToast } from "@/hooks/use-toast";

const Reviews = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Form state
  const [formData, setFormData] = useState({
    rating: 5,
    title: "",
    comment: "",
    serviceType: "location",
    listing: "" // ID de l'annonce concernée
  });

  // Fetch reviews
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params: {
        page: number;
        limit: number;
        sortBy?: string;
        sortOrder: "desc" | "asc";
        serviceType?: string;
        rating?: number;
      } = {
        page: currentPage,
        limit: 10,
        sortBy,
        sortOrder: "desc"
      };

      if (filter !== "all") {
        if (filter === "location" || filter === "service" || filter === "plateforme" || filter === "autre") {
          params.serviceType = filter;
        } else if (filter === "5" || filter === "4" || filter === "3" || filter === "2" || filter === "1") {
          params.rating = parseInt(filter);
        }
      }

      const response = await apiClient.getReviews(params);
      setReviews(response.reviews || []);
      setTotalPages(response.totalPages || 1);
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
  }, [currentPage, filter, sortBy, toast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.comment.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Envoyer les champs requis par le backend (listing maintenant optionnel)
      const reviewData = {
        rating: formData.rating,
        title: formData.title,
        comment: formData.comment,
        serviceType: formData.serviceType
      };
      
      await apiClient.createReview(reviewData);
      toast({
        title: "Review publiée !",
        description: "Votre review a été publiée avec succès et est maintenant visible.",
      });
      
      // Reset form
      setFormData({
        rating: 5,
        title: "",
        comment: "",
        serviceType: "location",
        listing: ""
      });
      setShowCreateDialog(false);
      
      // Refresh reviews
      fetchReviews();
    } catch (error) {
      console.error("Error creating review:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer votre review.",
        variant: "destructive",
      });
    }
  };

  const handleMarkHelpful = async (reviewId: string) => {
    try {
      await apiClient.markReviewHelpful(reviewId);
      setReviews(prev => 
        prev.map(review => 
          review._id === reviewId 
            ? { 
                ...review, 
                helpful: review.helpful ? [...review.helpful, user?.id || ""] : [user?.id || ""]
              }
            : review
        )
      );
      toast({
        title: "Review marquée comme utile",
        description: "Merci pour votre retour !",
      });
    } catch (error) {
      console.error("Error marking review as helpful:", error);
      toast({
        title: "Erreur",
        description: "Impossible de marquer la review comme utile.",
        variant: "destructive",
      });
    }
  };

  const handleAcceptReview = async (reviewId: string) => {
    try {
      await apiClient.acceptReview(reviewId);
      setReviews(prev => 
        prev.map(review => 
          review._id === reviewId 
            ? { ...review, status: "approved" }
            : review
        )
      );
      toast({
        title: "Review acceptée",
        description: "La review a été acceptée et est maintenant visible.",
      });
    } catch (error) {
      console.error("Error accepting review:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'accepter la review.",
        variant: "destructive",
      });
    }
  };

  const handleEditReview = (review: Review) => {
    setEditingReview(review);
    setFormData({
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      serviceType: review.serviceType,
      listing: (review as any).listing || ""
    });
    setShowEditDialog(true);
    setShowCreateDialog(false);
  };

  const handleUpdateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.comment.trim() || !editingReview) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs.",
        variant: "destructive",
      });
      return;
    }

    try {
      const reviewData = {
        rating: formData.rating,
        title: formData.title,
        comment: formData.comment,
        serviceType: formData.serviceType
      };
      
      await (apiClient as any).updateReview(editingReview._id, reviewData);
      setReviews(prev => 
        prev.map(review => 
          review._id === editingReview._id 
            ? { ...review, ...reviewData }
            : review
        )
      );
      toast({
        title: "Review modifiée !",
        description: "Votre review a été mise à jour avec succès.",
      });
      
      // Reset form
      setFormData({
        rating: 5,
        title: "",
        comment: "",
        serviceType: "location",
        listing: ""
      });
      setShowEditDialog(false);
      setEditingReview(null);
      
      // Refresh reviews
      fetchReviews();
    } catch (error) {
      console.error("Error updating review:", error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier votre review.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette review ?")) {
      return;
    }

    try {
      await apiClient.deleteReview(reviewId);
      setReviews(prev => prev.filter(review => review._id !== reviewId));
      toast({
        title: "Review supprimée",
        description: "Votre review a été supprimée avec succès.",
      });
    } catch (error) {
      console.error("Error deleting review:", error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer votre review.",
        variant: "destructive",
      });
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={`star-${i}`}
        className={`w-4 h-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  const getServiceTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      location: "Location",
      service: "Service",
      plateforme: "Plateforme",
      autre: "Autre"
    };
    return labels[type] || type;
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/4 mb-8"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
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
            <h1 className="text-3xl font-bold mb-2">Reviews</h1>
            <p className="text-muted-foreground">
              Partagez votre expérience et découvrez les avis des autres utilisateurs.
            </p>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Plus className="w-5 h-5" />
                Écrire une review
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Écrire une review</DialogTitle>
                <DialogDescription>
                  Partagez votre expérience en laissant une review sur nos services.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <Label htmlFor="serviceType">Type de service</Label>
                  <Select value={formData.serviceType} onValueChange={(value) => setFormData(prev => ({ ...prev, serviceType: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="location">Location</SelectItem>
                      <SelectItem value="service">Service</SelectItem>
                      <SelectItem value="plateforme">Plateforme</SelectItem>
                      <SelectItem value="autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="rating">Note</Label>
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= formData.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300 hover:text-yellow-400"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="title">Titre</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Titre de votre review"
                    maxLength={100}
                  />
                </div>

                <div>
                  <Label htmlFor="comment">Commentaire</Label>
                  <Textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Décrivez votre expérience..."
                    maxLength={500}
                    rows={4}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
                    Annuler
                  </Button>
                  <Button type="submit" className="flex-1">
                    Envoyer la review
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Dialog */}
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Modifier la review</DialogTitle>
                <DialogDescription>
                  Modifiez votre review existante.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpdateReview} className="space-y-4">
                <div>
                  <Label htmlFor="serviceType">Type de service</Label>
                  <Select value={formData.serviceType} onValueChange={(value) => setFormData(prev => ({ ...prev, serviceType: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="location">Location</SelectItem>
                      <SelectItem value="service">Service</SelectItem>
                      <SelectItem value="plateforme">Plateforme</SelectItem>
                      <SelectItem value="autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="rating">Note</Label>
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= formData.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300 hover:text-yellow-400"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="title">Titre</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Titre de votre review"
                    maxLength={100}
                  />
                </div>

                <div>
                  <Label htmlFor="comment">Commentaire</Label>
                  <Textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Décrivez votre expérience..."
                    maxLength={500}
                    rows={4}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)} className="flex-1">
                    Annuler
                  </Button>
                  <Button type="submit" className="flex-1">
                    Mettre à jour
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filtrer:</span>
          </div>
          
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filter === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              Toutes
            </button>
            <button
              type="button"
              onClick={() => setFilter("location")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filter === "location"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              Location
            </button>
            <button
              type="button"
              onClick={() => setFilter("service")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filter === "service"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              Service
            </button>
            <button
              type="button"
              onClick={() => setFilter("plateforme")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filter === "plateforme"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              Plateforme
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Trier:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Plus récent</SelectItem>
                <SelectItem value="rating">Mieux noté</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Aucune review</h3>
                  <p className="text-muted-foreground mb-4">
                    Soyez le premier à partager votre expérience !
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    Écrire la première review
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            reviews.map((review) => (
              <Card key={review._id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {review.user?.firstName?.[0] || 'U'}
                        {review.user?.lastName?.[0] || ''}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">
                            {review.user?.firstName || 'Utilisateur'} {review.user?.lastName || ''}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex">
                              {renderStars(review.rating || 0)}
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {getServiceTypeLabel(review.serviceType || "autre")}
                            </Badge>
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      
                      <h5 className="font-medium mb-2">{review.title || "Sans titre"}</h5>
                      <p className="text-muted-foreground mb-4">{review.comment || "Aucun commentaire"}</p>
                      
                      {review.reply && review.reply.author && (
                        <div className="bg-muted/50 rounded-lg p-3 mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium">
                              {review.reply.author.firstName} {review.reply.author.lastName}
                            </span>
                            <Badge variant="outline" className="text-xs">Réponse</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{review.reply.text}</p>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleMarkHelpful(review._id!)}
                          className={`flex items-center gap-1 text-sm ${
                            review.helpful?.includes(user?.id || "")
                              ? "text-primary"
                              : "text-muted-foreground hover:text-primary"
                          } transition-colors`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          Utile ({review.helpful?.length || 0})
                        </button>
                        
                        {/* Actions pour le propriétaire de la review */}
                        {user?.id === review.user?._id && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditReview(review)}
                              className="flex items-center gap-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors border border-gray-200"
                            >
                              <Edit className="w-4 h-4" />
                              Modifier
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(review._id!)}
                              className="flex items-center gap-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors border border-gray-200"
                            >
                              <Trash2 className="w-4 h-4" />
                              Supprimer
                            </button>
                          </div>
                        )}
                        
                        {user?.role === "admin" && review.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => handleAcceptReview(review._id!)}
                            className="flex items-center gap-1 text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accepter
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Précédent
            </Button>
            <span className="flex items-center px-4 text-sm text-muted-foreground">
              Page {currentPage} sur {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Suivant
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Reviews;