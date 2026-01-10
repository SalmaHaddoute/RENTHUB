import { useState, useEffect, useCallback } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Flag, Send, CheckCircle, XCircle, Clock, AlertTriangle, Trash2, MessageSquareWarning } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiClient, type Review } from "@/api";
import { useAuth } from "@/contexts/AuthContext";

const AdminReviews = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "flagged">("all");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportAction, setReportAction] = useState<"delete" | "warn" | "ignore">("ignore");
  
  // États pour les réclamations
  const [isComplaintDialogOpen, setIsComplaintDialogOpen] = useState(false);
  const [complaintType, setComplaintType] = useState<'warning' | 'deletion_notice' | 'content_violation' | 'spam' | 'inappropriate'>('warning');
  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintMessage, setComplaintMessage] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params: {
        page: number;
        limit: number;
        status?: string;
        flagged?: boolean;
      } = {
        page: 1,
        limit: 50,
      };

      if (filter === "pending") {
        params.status = "pending";
      } else if (filter === "approved") {
        params.status = "approved";
      } else if (filter === "rejected") {
        params.status = "rejected";
      } else if (filter === "flagged") {
        params.flagged = true;
      }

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
      setLoading(false);
    }
  }, [filter, toast]);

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
        description: "La review a été rejetée et ne sera pas visible.",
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

  const handleReplyToReview = async (reviewId: string) => {
    if (!replyText.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer une réponse.",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiClient.replyToReview(reviewId, replyText);
      toast({
        title: "Réponse envoyée",
        description: "Votre réponse a été ajoutée à la review.",
      });
      setReplyText("");
      setIsReplyDialogOpen(false);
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

  const handleCreateComplaint = async () => {
    if (!selectedReview) return;
    
    if (!complaintTitle.trim() || !complaintMessage.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs.",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiClient.createComplaint({
        reviewId: selectedReview._id,
        type: complaintType,
        title: complaintTitle,
        message: complaintMessage,
      });
      
      toast({
        title: "Réclamation envoyée",
        description: "La réclamation a été envoyée à l'utilisateur avec succès.",
      });
      
      // Si c'est une notification de suppression, supprimer aussi la review
      if (complaintType === 'deletion_notice') {
        await apiClient.deleteReview(selectedReview._id);
        toast({
          title: "Review supprimée",
          description: "La review a été supprimée suite à la réclamation.",
        });
        fetchReviews();
      }
      
      // Réinitialiser le formulaire
      setComplaintTitle("");
      setComplaintMessage("");
      setComplaintType("warning");
      setIsComplaintDialogOpen(false);
    } catch (error) {
      console.error("Error creating complaint:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la réclamation.",
        variant: "destructive",
      });
    }
  };

  const handleFlaggedReview = async (reviewId: string, action: string, reason: string) => {
    try {
      await apiClient.handleFlaggedReview(reviewId, { action, reason });
      toast({
        title: "Action effectuée",
        description: `La review a été ${action === "delete" ? "supprimée" : action === "warn" ? "signalée avec avertissement" : "ignorée"}.`,
      });
      setReportReason("");
      setReportAction("ignore");
      setIsReportDialogOpen(false);
      fetchReviews();
    } catch (error) {
      console.error("Error handling flagged review:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'effectuer cette action.",
        variant: "destructive",
      });
    }
  };

  const getStatusConfig = (status: string, flagged: boolean) => {
    if (flagged) {
      return {
        label: "Signalée",
        color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        icon: Flag,
      };
    }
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

  const filteredReviews = reviews.filter(review => {
    if (filter === "all") return true;
    if (filter === "flagged") return review.flagged;
    return review.status === filter;
  });

  const stats = [
    {
      title: "En attente",
      value: reviews.filter(r => r.status === "pending").length,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      title: "Approuvées",
      value: reviews.filter(r => r.status === "approved").length,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Rejetées",
      value: reviews.filter(r => r.status === "rejected").length,
      icon: XCircle,
      color: "text-red-500",
    },
    {
      title: "Signalées",
      value: reviews.filter(r => r.flagged).length,
      icon: Flag,
      color: "text-orange-500",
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
          <h1 className="text-3xl font-bold mb-2">Gestion des Reviews</h1>
          <p className="text-muted-foreground">
            Modérez les reviews des utilisateurs et gérez les signalements.
          </p>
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

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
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
                variant={filter === "flagged" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("flagged")}
              >
                Signalées
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reviews List */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des Reviews</CardTitle>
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
                  {filter === "flagged" && "Aucune review signalée"}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReviews.map((review) => {
                  const StatusIcon = getStatusConfig(review.status, review.flagged).icon;
                  return (
                    <Card key={review._id} className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <Avatar className="w-12 h-12">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {review.user?.firstName?.[0]}{review.user?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">
                                {review.user?.firstName} {review.user?.lastName}
                              </h4>
                              <Badge className={getStatusConfig(review.status, review.flagged).color}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {getStatusConfig(review.status, review.flagged).label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center">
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
                                <span className="ml-1 text-sm font-medium">{review.rating}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(String(review.createdAt)).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                            <p className="text-muted-foreground mb-2">{review.comment}</p>
                            {review.listing && (
                              <div className="text-sm text-muted-foreground">
                                Pour l'annonce: <span className="font-medium">{review.listing.title}</span>
                              </div>
                            )}
                            {review.reply && (
                              <div className="mt-3 p-3 bg-muted rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <Send className="w-4 h-4 text-primary" />
                                  <span className="text-sm font-medium">Réponse du propriétaire</span>
                                </div>
                                <p className="text-sm">{String(review.reply)}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {/* Boutons pour reviews en attente */}
                        {review.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApproveReview(review._id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Accepter
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRejectReview(review._id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Rejeter
                            </Button>
                          </>
                        )}
                        
                        {/* Boutons pour reviews approuvées (uniquement gris et readonly) */}
                        {review.status === "approved" && (
                          <>
                            <Button
                              size="sm"
                              disabled
                              variant="secondary"
                              className="opacity-50 cursor-not-allowed"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approuvée
                            </Button>
                            <Button
                              size="sm"
                              disabled
                              variant="secondary"
                              className="opacity-50 cursor-not-allowed"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Rejetée
                            </Button>
                          </>
                        )}
                        
                        {/* Boutons pour reviews rejetées (uniquement gris et readonly) */}
                        {review.status === "rejected" && (
                          <>
                            <Button
                              size="sm"
                              disabled
                              variant="secondary"
                              className="opacity-50 cursor-not-allowed"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approuvée
                            </Button>
                            <Button
                              size="sm"
                              disabled
                              variant="secondary"
                              className="opacity-50 cursor-not-allowed"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Rejetée
                            </Button>
                          </>
                        )}
                        
                        <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedReview(review);
                                setReplyText("");
                              }}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Répondre
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Répondre à la review</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <Textarea
                                placeholder="Écrivez votre réponse..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                rows={4}
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => setIsReplyDialogOpen(false)}
                                >
                                  Annuler
                                </Button>
                                <Button
                                  onClick={() => selectedReview && handleReplyToReview(selectedReview._id)}
                                >
                                  Envoyer
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        {review.flagged && (
                          <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedReview(review);
                                }}
                                className="text-orange-600 hover:text-orange-700"
                              >
                                <AlertTriangle className="w-4 h-4 mr-1" />
                                Gérer le signalement
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Gérer le signalement</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <label className="text-sm font-medium mb-2 block">Action</label>
                                  <Select value={reportAction} onValueChange={setReportAction}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="ignore">Ignorer</SelectItem>
                                      <SelectItem value="warn">Avertir l'utilisateur</SelectItem>
                                      <SelectItem value="delete">Supprimer la review</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-sm font-medium mb-2 block">Raison</label>
                                  <Textarea
                                    placeholder="Raison de la décision..."
                                    value={reportReason}
                                    onChange={(e) => setReportReason(e.target.value)}
                                    rows={3}
                                  />
                                </div>
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    onClick={() => setIsReportDialogOpen(false)}
                                  >
                                    Annuler
                                  </Button>
                                  <Button
                                    onClick={() => selectedReview && handleFlaggedReview(selectedReview._id, reportAction, reportReason)}
                                  >
                                    Confirmer
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}

                        {/* Dialog pour envoyer une réclamation */}
                        <Dialog open={isComplaintDialogOpen} onOpenChange={setIsComplaintDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedReview(review);
                                setComplaintTitle("");
                                setComplaintMessage("");
                                setComplaintType("warning");
                              }}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <MessageSquareWarning className="w-4 h-4 mr-1" />
                              Envoyer une réclamation
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Envoyer une réclamation</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium mb-2 block">Type de réclamation</label>
                                <Select value={complaintType} onValueChange={(value: 'warning' | 'deletion_notice' | 'content_violation' | 'spam' | 'inappropriate') => setComplaintType(value)}>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="warning">Avertissement</SelectItem>
                                    <SelectItem value="deletion_notice">Notification de suppression</SelectItem>
                                    <SelectItem value="content_violation">Violation de contenu</SelectItem>
                                    <SelectItem value="spam">Spam</SelectItem>
                                    <SelectItem value="inappropriate">Contenu inapproprié</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <label className="text-sm font-medium mb-2 block">Titre</label>
                                <input
                                  type="text"
                                  placeholder="Titre de la réclamation..."
                                  value={complaintTitle}
                                  onChange={(e) => setComplaintTitle(e.target.value)}
                                  className="w-full p-2 border rounded-md"
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium mb-2 block">Message</label>
                                <Textarea
                                  placeholder="Description de la réclamation..."
                                  value={complaintMessage}
                                  onChange={(e) => setComplaintMessage(e.target.value)}
                                  rows={4}
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => setIsComplaintDialogOpen(false)}
                                >
                                  Annuler
                                </Button>
                                <Button
                                  onClick={handleCreateComplaint}
                                >
                                  Envoyer
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteReview(review._id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Supprimer
                        </Button>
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

export default AdminReviews;
