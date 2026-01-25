import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Users, Euro, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface LocationConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservation: {
    _id: string;
    listing: {
      title: string;
      location: string;
      price: number;
      images?: string[];
    };
    renter: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber?: string;
    };
    startDate: string;
    endDate: string;
    totalPrice: number;
    status: string;
  };
  onConfirm: (reservationId: string) => void;
}

const LocationConfirmationModal: React.FC<LocationConfirmationModalProps> = ({
  isOpen,
  onClose,
  reservation,
  onConfirm,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const calculateNights = () => {
    if (!reservation.startDate || !reservation.endDate) return 0;
    const start = new Date(reservation.startDate);
    const end = new Date(reservation.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      await onConfirm(reservation._id);
      
      // Afficher un toast de succès
      toast({
        title: "Location confirmée!",
        description: "Vous allez être redirigé vers la page de contrat.",
      });

      // Fermer le modal
      onClose();

      // Rediriger vers la page de contrat après un court délai
      setTimeout(() => {
        navigate(`/gestion-contracts?reservationId=${reservation._id}&action=sign`);
      }, 1500);
      
    } catch (error) {
      console.error('Error confirming reservation:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la confirmation.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const nights = calculateNights();
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  const statusLabels = {
    pending: "En attente de confirmation",
    approved: "Confirmée",
    rejected: "Rejetée",
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Confirmer la location
          </DialogTitle>
          <DialogDescription>
            Veuillez vérifier les détails de la réservation avant de confirmer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Détails de la réservation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Détails de la réservation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Logement</div>
                  <div className="font-medium">{reservation.listing.title}</div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {reservation.listing.location}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Dates</div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4" />
                    {new Date(reservation.startDate).toLocaleDateString('fr-FR')} - {new Date(reservation.endDate).toLocaleDateString('fr-FR')}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {nights} nuit{nights > 1 ? 's' : ''}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Locataire</div>
                  <div className="font-medium">
                    {reservation.renter.firstName} {reservation.renter.lastName}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {reservation.renter.email}
                  </div>
                  {reservation.renter.phoneNumber && (
                    <div className="text-sm text-muted-foreground">
                      {reservation.renter.phoneNumber}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Prix</div>
                  <div className="flex items-center gap-2">
                    <Euro className="w-4 h-4" />
                    <span className="font-medium text-lg">{reservation.listing.price}</span>
                    <span className="text-sm text-muted-foreground">/nuit</span>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    Total: {reservation.totalPrice}€
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image du logement */}
          {reservation.listing.images && reservation.listing.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Logement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={reservation.listing.images[0]}
                    alt={reservation.listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Statut actuel */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">Statut actuel:</span>
            </div>
            <Badge className={statusColors[reservation.status as keyof typeof statusColors]}>
              {statusLabels[reservation.status as keyof typeof statusLabels]}
            </Badge>
          </div>

          {/* Avertissement */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Important:</p>
              <p>
                En confirmant cette location, vous acceptez les termes et conditions du contrat de location.
                Un contrat sera généré pour votre signature électronique.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Annuler
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={isProcessing || reservation.status === 'approved'}
            className="bg-green-600 hover:bg-green-700"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Traitement...
              </>
            ) : reservation.status === 'approved' ? (
              'Déjà confirmée'
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Confirmer la location
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LocationConfirmationModal;
