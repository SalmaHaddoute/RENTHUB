import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, CheckCircle, Clock, AlertCircle, Calendar, User, Building, Printer } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/api';

interface DigitalContract {
  _id: string;
  contractNumber: string;
  reservation: {
    _id: string;
    listing: {
      title: string;
      address: string;
    };
    owner: {
      firstName: string;
      lastName: string;
      email: string;
    };
    renter: {
      firstName: string;
      lastName: string;
      email: string;
    };
    startDate: string;
    endDate: string;
    totalPrice: number;
  };
  template: string;
  status: string;
  signatures: Array<{
    user: {
      firstName: string;
      lastName: string;
    };
    role: string;
    signedAt: string;
  }>;
  pdfUrl?: string;
  createdAt: string;
}

const GestionContracts: React.FC = () => {
  const [contracts, setContracts] = useState<DigitalContract[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [autoCreateContract, setAutoCreateContract] = useState(false);
  const [reservationId, setReservationId] = useState<string | null>(null);

  // Vérifier si on vient de confirmer une réservation
  useEffect(() => {
    const reservationIdParam = searchParams.get('reservationId');
    const action = searchParams.get('action');
    
    if (reservationIdParam && action === 'sign') {
      setReservationId(reservationIdParam);
      setAutoCreateContract(true);
      
      // Créer automatiquement le contrat pour cette réservation
      createContractFromReservation(reservationIdParam);
    }
  }, [searchParams]);

  const createContractFromReservation = async (resId: string) => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const token = user?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        toast({
          title: "Erreur d'authentification",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
        return;
      }

      // Récupérer les détails de la réservation pour avoir les informations nécessaires
      const reservationResponse = await fetch(`http://localhost:5000/api/reservations/${resId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!reservationResponse.ok) {
        console.error('Failed to fetch reservation details');
        throw new Error('Impossible de récupérer les détails de la réservation');
      }
      
      const reservation = await reservationResponse.json();
      
      // Créer le contrat avec tous les champs requis
      const contractData = {
        reservationId: resId,
        template: 'standard',
        status: 'draft',
        autoGenerate: true,
        terms: `Contrat de location pour ${reservation.listing?.title || 'Logement'} entre ${reservation.renter?.firstName} ${reservation.renter?.lastName} et le propriétaire. Durée: ${new Date(reservation.startDate).toLocaleDateString('fr-FR')} au ${new Date(reservation.endDate).toLocaleDateString('fr-FR')}. Prix: ${reservation.totalPrice}€.`,
        startDate: reservation.startDate,
        endDate: reservation.endDate,
        totalPrice: reservation.totalPrice,
        ownerInfo: {
          firstName: user?.firstName || 'Propriétaire',
          lastName: user?.lastName || '',
          email: user?.email || ''
        },
        renterInfo: {
          firstName: reservation.renter?.firstName || '',
          lastName: reservation.renter?.lastName || '',
          email: reservation.renter?.email || ''
        }
      };
      
      console.log('Creating contract with data:', contractData);
      
      const contractResponse = await fetch('http://localhost:5000/api/contracts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contractData)
      });
      
      if (!contractResponse.ok) {
        const errorData = await contractResponse.json();
        console.error('Contract creation error:', errorData);
        throw new Error(errorData.message || 'Erreur lors de la création du contrat');
      }
      
      const newContract = await contractResponse.json();
      console.log('Contract created successfully:', newContract);
      
      // Afficher un toast de succès
      toast({
        title: "Contrat créé avec succès!",
        description: "Le contrat a été généré automatiquement pour la réservation confirmée.",
      });
      
      // Rafraîchir la liste des contrats et réservations
      fetchContracts();
      fetchReservations();
      
      // Nettoyer les paramètres URL si présents
      if (searchParams.get('reservationId') === resId) {
        navigate('/gestion-contracts', { replace: true });
      }
      
    } catch (error) {
      console.error('Error creating contract:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue lors de la création du contrat.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchContracts();
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const token = user?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        setReservations([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/reservations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error(`HTTP error! status: ${response.status}`);
        setReservations([]);
      } else {
        const data = await response.json();
        setReservations(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
      setReservations([]);
    }
  };

  const fetchContracts = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const token = user?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        setContracts([]);
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/contracts', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Unauthorized - Invalid or expired token');
          // Rediriger vers login si token invalide
          window.location.href = '/login';
        } else {
          console.error(`HTTP error! status: ${response.status}`);
        }
        setContracts([]);
      } else {
        const data = await response.json();
        setContracts(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching contracts:', error);
      setContracts([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'pending_signature': return 'bg-yellow-100 text-yellow-800';
      case 'signed': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'pending_signature': return <Clock className="w-4 h-4" />;
      case 'signed': return <CheckCircle className="w-4 h-4" />;
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  // Combiner les contrats et les réservations confirmées
  const getConfirmedLocations = () => {
    const confirmedItems: any[] = [];
    
    // Ajouter les contrats existants
    if (Array.isArray(contracts)) {
      contracts.forEach(contract => {
        confirmedItems.push({
          ...contract,
          type: 'contract',
          id: contract._id,
          contractNumber: contract.contractNumber,
          listing: contract.reservation.listing,
          renter: contract.reservation.renter,
          startDate: contract.reservation.startDate,
          endDate: contract.reservation.endDate,
          totalPrice: contract.reservation.totalPrice,
          status: contract.status,
          signatures: contract.signatures,
          pdfUrl: contract.pdfUrl
        });
      });
    }
    
    // Ajouter les réservations confirmées sans contrat
    if (Array.isArray(reservations)) {
      reservations.forEach(reservation => {
        // Vérifier si la réservation est confirmée mais n'a pas de contrat
        const hasContract = contracts.some(contract => 
          contract.reservation._id === reservation._id
        );
        
        if ((reservation.status === 'approved' || reservation.status === 'confirmed') && !hasContract) {
          confirmedItems.push({
            ...reservation,
            type: 'reservation',
            id: reservation._id,
            contractNumber: `RES-${reservation._id.slice(-6)}`,
            listing: reservation.listing,
            renter: reservation.renter,
            startDate: reservation.startDate,
            endDate: reservation.endDate,
            totalPrice: reservation.totalPrice,
            status: reservation.status,
            signatures: [],
            pdfUrl: null
          });
        }
      });
    }
    
    return confirmedItems;
  };

  const confirmedLocations = getConfirmedLocations();

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Brouillon';
      case 'pending_signature': return 'En attente de signature';
      case 'signed': return 'Signé';
      case 'active': return 'Actif';
      case 'completed': return 'Terminé';
      case 'approved': return 'Confirmée';
      case 'confirmed': return 'Confirmée';
      default: return status;
    }
  };

  const downloadContract = (location: any) => {
    // Si c'est un contrat avec PDF URL
    if (location.pdfUrl) {
      const link = document.createElement('a');
      link.href = location.pdfUrl;
      link.download = `contrat-${location.contractNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Si pas de PDF URL, utiliser la fonction d'impression
      printContract(location);
    }
  };

  const printContract = (location: any) => {
    // Créer le contenu HTML pour l'impression
    const printContent = `
      <html>
        <head>
          <title>Contrat de Location #${location.contractNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .info { margin-bottom: 10px; }
            .signature { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 20px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>CONTRAT DE LOCATION</h1>
            <h2>Numéro: #${location.contractNumber}</h2>
          </div>
          
          <div class="section">
            <h3>LOGEMENT</h3>
            <div class="info"><strong>Titre:</strong> ${location.listing.title}</div>
            <div class="info"><strong>Adresse:</strong> ${location.listing.address}</div>
          </div>
          
          <div class="section">
            <h3>LOCATAIRE</h3>
            <div class="info"><strong>Nom:</strong> ${location.renter.firstName} ${location.renter.lastName}</div>
            <div class="info"><strong>Email:</strong> ${location.renter.email}</div>
          </div>
          
          <div class="section">
            <h3>DATES ET DURÉE</h3>
            <div class="info"><strong>Début:</strong> ${new Date(location.startDate).toLocaleDateString('fr-FR')}</div>
            <div class="info"><strong>Fin:</strong> ${new Date(location.endDate).toLocaleDateString('fr-FR')}</div>
            <div class="info"><strong>Durée:</strong> ${Math.ceil((new Date(location.endDate).getTime() - new Date(location.startDate).getTime()) / (1000 * 60 * 60 * 24))} nuits</div>
          </div>
          
          <div class="section">
            <h3>PRIX</h3>
            <div class="info"><strong>Prix total:</strong> ${location.totalPrice.toFixed(0)}€</div>
          </div>
          
          <div class="section">
            <h3>STATUT</h3>
            <div class="info"><strong>Statut:</strong> ${getStatusLabel(location.status)}</div>
          </div>
          
          ${location.signatures && location.signatures.length > 0 ? `
          <div class="signature">
            <h3>SIGNATURES</h3>
            ${location.signatures.map((sig: any) => `
              <div class="info">
                <strong>${sig.user.firstName} ${sig.user.lastName} (${sig.role})</strong> - 
                Signé le ${new Date(sig.signedAt).toLocaleDateString('fr-FR')}
              </div>
            `).join('')}
          </div>
          ` : ''}
          
          <div class="signature">
            <div class="info">Fait à ${new Date().toLocaleDateString('fr-FR')}</div>
          </div>
        </body>
      </html>
    `;

    // Créer une fenêtre d'impression
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Locations Confirmées</h1>
          <p className="text-muted-foreground">Gérez les contrats pour vos locations confirmées</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total locations</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{confirmedLocations.length}</div>
              <p className="text-xs text-muted-foreground">confirmées</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actives</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{confirmedLocations.filter(c => c.status === 'active' || c.status === 'signed' || c.status === 'approved' || c.status === 'confirmed').length}</div>
              <p className="text-xs text-muted-foreground">en cours</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{confirmedLocations.filter(c => c.status === 'pending_signature').length}</div>
              <p className="text-xs text-muted-foreground">de signature</p>
            </CardContent>
          </Card>
        </div>

        {/* Locations Confirmées */}
        <div className="space-y-4">
          {confirmedLocations.length > 0 ? (
            confirmedLocations.map((location, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {location.type === 'contract' ? 'Contrat' : 'Réservation'} #{location.contractNumber}
                        </CardTitle>
                        <CardDescription>
                          {location.listing.title}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(location.status)}>
                      {getStatusIcon(location.status)}
                      <span className="ml-1">{getStatusLabel(location.status)}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Informations du logement */}
                  <div className="flex items-start gap-3">
                    <Building className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <div className="font-medium">{location.listing.title}</div>
                      <div className="text-sm text-muted-foreground">{location.listing.address}</div>
                    </div>
                  </div>

                  {/* Informations du locataire */}
                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <div className="font-medium">
                        {location.renter.firstName} {location.renter.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground">{location.renter.email}</div>
                    </div>
                  </div>

                  {/* Dates et prix */}
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <div className="font-medium">
                        {new Date(location.startDate).toLocaleDateString('fr-FR')} - {new Date(location.endDate).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {Math.ceil((new Date(location.endDate).getTime() - new Date(location.startDate).getTime()) / (1000 * 60 * 60 * 24))} nuits
                      </div>
                    </div>
                  </div>

                  {/* Prix */}
                  <div className="flex items-start gap-3">
                    <div className="w-4 h-4 text-muted-foreground mt-1">€</div>
                    <div>
                      <div className="font-medium text-lg text-green-600">
                        {location.totalPrice.toFixed(0)}€
                      </div>
                      <div className="text-sm text-muted-foreground">Prix total</div>
                    </div>
                  </div>

                  {/* Type */}
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <div className="font-medium">
                        {location.type === 'contract' ? 'Contrat formel' : 'Réservation confirmée'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {location.type === 'contract' ? 'Contrat généré' : 'En attente de génération de contrat'}
                      </div>
                    </div>
                  </div>

                  {/* Signatures */}
                  {location.signatures && location.signatures.length > 0 && (
                    <div className="border-t pt-4">
                      <div className="text-sm font-medium mb-2">Signatures:</div>
                      <div className="space-y-1">
                        {location.signatures.map((sig: any, sigIndex: number) => (
                          <div key={sigIndex} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-3 h-3 text-green-600" />
                            <span>{sig.user.firstName} {sig.user.lastName} ({sig.role})</span>
                            <span className="text-muted-foreground">
                              - {new Date(sig.signedAt).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-4 border-t">
                    {location.type === 'contract' ? (
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => printContract(location)}
                      >
                        <Printer className="w-4 h-4 mr-2" />
                        Imprimer le contrat
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => createContractFromReservation(location._id)}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Générer le contrat
                      </Button>
                    )}
                    {location.pdfUrl && (
                      <Button size="sm" variant="outline" onClick={() => downloadContract(location)}>
                        <Download className="w-4 h-4 mr-2" />
                        Télécharger
                      </Button>
                    )}
                    {location.status === 'pending_signature' && (
                      <Button size="sm" variant="outline">
                        <FileText className="w-4 h-4 mr-2" />
                        Signer
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucune location confirmée</h3>
                <p className="text-muted-foreground">
                  Les locations confirmées apparaîtront ici une fois que vous les accepterez depuis le dashboard.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default GestionContracts;
