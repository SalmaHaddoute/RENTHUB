import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, MessageSquare, Flag, Trash2, Megaphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";

const CreateComplaint = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Récupérer les données de la review depuis l'état de navigation
  const reviewData = location.state?.reviewData;
  
  const [formData, setFormData] = useState({
    reviewId: reviewData?._id || "",
    type: "contenu_inapproprie" as const,
    title: "",
    message: ""
  });
  
  const [loading, setLoading] = useState(false);

  const complaintTypes = [
    {
      value: "contenu_inapproprie",
      label: "Contenu inapproprié",
      icon: AlertTriangle,
      description: "Contenu offensant, haineux ou inapproprié"
    },
    {
      value: "publicité",
      label: "Publicité / Advertising",
      icon: Megaphone,
      description: "Contenu promotionnel ou publicitaire non sollicité"
    },
    {
      value: "spam",
      label: "Spam",
      icon: MessageSquare,
      description: "Contenu répétitif ou sans pertinence"
    },
    {
      value: "autre_motif",
      label: "Autre motif",
      icon: Flag,
      description: "Autre raison non spécifiée"
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.reviewId) {
      toast({
        title: "Erreur",
        description: "Aucune review spécifiée pour la réclamation.",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      await apiClient.createComplaint({
        reviewId: formData.reviewId,
        type: formData.type,
        title: formData.title,
        message: formData.message
      });
      
      toast({
        title: "Réclamation envoyée",
        description: "Votre réclamation a été envoyée avec succès et sera examinée par notre équipe.",
      });
      
      navigate("/reviews");
    } catch (error) {
      console.error("Error creating complaint:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la réclamation. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedType = complaintTypes.find(type => type.value === formData.type);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Signaler une review</h1>
            <p className="text-muted-foreground">
              Signalez une review qui ne respecte pas les règles de notre plateforme.
            </p>
          </div>

          {reviewData && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Review concernée
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Note:</span>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`w-4 h-4 ${
                            i < reviewData.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-gray-300"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="ml-1 text-sm">({reviewData.rating}/5)</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Titre:</span> {reviewData.title}
                  </div>
                  <div>
                    <span className="font-medium">Commentaire:</span>
                    <p className="text-sm text-muted-foreground italic mt-1">
                      "{reviewData.comment}"
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Auteur:</span> {reviewData.user?.firstName} {reviewData.user?.lastName}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Détails de la réclamation</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="type">Motif de la réclamation</Label>
                  <Select value={formData.type} onValueChange={(value: any) => setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Sélectionnez un motif" />
                    </SelectTrigger>
                    <SelectContent>
                      {complaintTypes.map((type) => {
                        const Icon = type.icon;
                        return (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <div>
                                <div className="font-medium">{type.label}</div>
                                <div className="text-xs text-muted-foreground">{type.description}</div>
                              </div>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {selectedType && (
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <selectedType.icon className="w-4 h-4" />
                        <span>{selectedType.description}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="title">Titre de la réclamation</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Décrivez brièvement le problème"
                    maxLength={100}
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="message">Description détaillée</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Expliquez en détail pourquoi cette review ne respecte pas nos règles..."
                    maxLength={500}
                    rows={4}
                    className="mt-2"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/reviews")}
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={loading}
                  >
                    {loading ? (
                      "Envoi en cours..."
                    ) : (
                      <>
                        <Flag className="w-4 h-4 mr-2" />
                        Envoyer la réclamation
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CreateComplaint;
