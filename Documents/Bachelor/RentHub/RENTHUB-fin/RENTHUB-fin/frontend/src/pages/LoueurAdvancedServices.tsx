import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Shield, TrendingUp, Download, CheckCircle, AlertCircle, BarChart3, Star, Clock, DollarSign } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface DigitalContract {
  _id: string;
  contractNumber: string;
  reservation: {
    _id: string;
    listing: {
      title: string;
    };
    owner: {
      firstName: string;
      lastName: string;
    };
    renter: {
      firstName: string;
      lastName: string;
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
}

interface Insurance {
  _id: string;
  policyNumber: string;
  reservation: {
    listing: {
      title: string;
    };
    startDate: string;
    endDate: string;
  };
  type: string;
  provider: string;
  coverageAmount: number;
  premium: number;
  status: string;
  coverageDetails: {
    theft: boolean;
    damage: boolean;
    liability: boolean;
    cancellation: boolean;
  };
}

interface PerformanceData {
  averageResponseTime: number;
  bookingRate: number;
  averageRating: number;
  totalRevenue: number;
  competitorComparison: {
    averagePrice: number;
    averageRating: number;
    bookingRate: number;
  };
}

const LoueurAdvancedServices: React.FC = () => {
  const [contracts, setContracts] = useState<DigitalContract[]>([]);
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContractDialog, setShowContractDialog] = useState(false);
  const [showInsuranceDialog, setShowInsuranceDialog] = useState(false);

  useEffect(() => {
    fetchContracts();
    fetchInsurances();
    fetchPerformance();
  }, []);

  const fetchContracts = async () => {
    try {
      const response = await fetch('/api/contracts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setContracts(data);
    } catch (error) {
      console.error('Error fetching contracts:', error);
    }
  };

  const fetchInsurances = async () => {
    try {
      const response = await fetch('/api/insurance', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setInsurances(data);
    } catch (error) {
      console.error('Error fetching insurances:', error);
    }
  };

  const fetchPerformance = async () => {
    try {
      // Mock data for demonstration
      const mockPerformance: PerformanceData = {
        averageResponseTime: 2.5,
        bookingRate: 78,
        averageRating: 4.6,
        totalRevenue: 15420,
        competitorComparison: {
          averagePrice: 85,
          averageRating: 4.2,
          bookingRate: 65
        }
      };
      setPerformance(mockPerformance);
    } catch (error) {
      console.error('Error fetching performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createContract = async (reservationId: string, template: string) => {
    try {
      const response = await fetch('/api/contracts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          reservationId,
          template,
          terms: 'Conditions générales de location...'
        })
      });
      const data = await response.json();
      setShowContractDialog(false);
      fetchContracts();
    } catch (error) {
      console.error('Error creating contract:', error);
    }
  };

  const createInsurance = async (reservationId: string, type: string) => {
    try {
      const response = await fetch('/api/insurance/options', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const options = await response.json();
      const selectedOption = options.find((opt) => opt.type === type);
      
      if (selectedOption) {
        const insuranceResponse = await fetch('/api/insurance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            reservationId,
            type,
            provider: selectedOption.provider,
            coverageAmount: selectedOption.coverageAmount,
            premium: selectedOption.premium,
            coverageDetails: selectedOption.coverageDetails
          })
        });
        const data = await insuranceResponse.json();
        setShowInsuranceDialog(false);
        fetchInsurances();
      }
    } catch (error) {
      console.error('Error creating insurance:', error);
    }
  };

  const signContract = async (contractId: string) => {
    try {
      // Mock signature - in real app, this would open a signature pad
      const signature = 'data:image/png;base64,mock-signature-data';
      const response = await fetch(`/api/contracts/${contractId}/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          signature,
          role: 'owner' // or 'renter' based on user
        })
      });
      const data = await response.json();
      fetchContracts();
    } catch (error) {
      console.error('Error signing contract:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Services avancés</h1>
          <p className="text-muted-foreground">Contrats digitaux, assurance et analyse de performance</p>
        </div>
      </div>

      {/* Performance Overview */}
      {performance && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Temps de réponse</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.averageResponseTime}h</div>
              <p className="text-xs text-muted-foreground">
                Moyenne cette semaine
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de réservation</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.bookingRate}%</div>
              <p className="text-xs text-muted-foreground">
                +{performance.bookingRate - performance.competitorComparison.bookingRate}% vs concurrents
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.averageRating}/5</div>
              <p className="text-xs text-muted-foreground">
                +{(performance.averageRating - performance.competitorComparison.averageRating).toFixed(1)} vs concurrents
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.totalRevenue.toFixed(0)}€</div>
              <p className="text-xs text-muted-foreground">
                Ce mois-ci
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contracts">Contrats digitaux</TabsTrigger>
          <TabsTrigger value="insurance">Assurance location</TabsTrigger>
          <TabsTrigger value="performance">Analyse de performance</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Contrats digitaux</h3>
            <Dialog open={showContractDialog} onOpenChange={setShowContractDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau contrat
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un contrat digital</DialogTitle>
                  <DialogDescription>
                    Créer un contrat digital pour une réservation
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="reservation">Réservation</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une réservation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Réservation #1 - Appartement Paris</SelectItem>
                        <SelectItem value="2">Réservation #2 - Maison Lyon</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="template">Modèle de contrat</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un modèle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="insurance_basic">Assurance de base</SelectItem>
                        <SelectItem value="insurance_full">Assurance complète</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="terms">Conditions spéciales</Label>
                    <Textarea id="terms" placeholder="Conditions spéciales..." />
                  </div>
                  <Button className="w-full">Créer le contrat</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {contracts.map((contract) => (
              <Card key={contract._id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <FileText className="w-8 h-8 text-blue-600" />
                      <div>
                        <div className="font-semibold">{contract.contractNumber}</div>
                        <div className="text-sm text-muted-foreground">
                          {contract.reservation.listing.title}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(contract.reservation.startDate).toLocaleDateString()} - {new Date(contract.reservation.endDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold">{contract.reservation.totalPrice.toFixed(2)}€</div>
                        <div className="text-sm text-muted-foreground">
                          {contract.reservation.owner.firstName} → {contract.reservation.renter.firstName}
                        </div>
                      </div>
                      <Badge 
                        variant={contract.status === 'signed' ? 'default' : 
                               contract.status === 'pending_signature' ? 'secondary' : 'outline'}
                      >
                        {contract.status === 'signed' ? 'Signé' : 
                         contract.status === 'pending_signature' ? 'En attente de signature' : contract.status}
                      </Badge>
                      {contract.status === 'pending_signature' && (
                        <Button size="sm" onClick={() => signContract(contract._id)}>
                          <Check className="w-4 h-4 mr-2" />
                          Signer
                        </Button>
                      )}
                      {contract.pdfUrl && (
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          PDF
                        </Button>
                      )}
                    </div>
                  </div>
                  {contract.signatures.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm font-medium mb-2">Signatures:</div>
                      <div className="flex gap-4">
                        {contract.signatures.map((signature, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium">{signature.user.firstName} {signature.user.lastName}</span>
                            <span className="text-muted-foreground ml-2">
                              ({signature.role}) - {new Date(signature.signedAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insurance" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Assurance location</h3>
            <Dialog open={showInsuranceDialog} onOpenChange={setShowInsuranceDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvelle assurance
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Souscrire une assurance</DialogTitle>
                  <DialogDescription>
                    Choisir une option d'assurance pour une réservation
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="reservation">Réservation</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une réservation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Réservation #1 - Appartement Paris</SelectItem>
                        <SelectItem value="2">Réservation #2 - Maison Lyon</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Type d'assurance</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basique - Protection vol</SelectItem>
                        <SelectItem value="premium">Premium - Protection complète</SelectItem>
                        <SelectItem value="comprehensive">Complète - Tous risques</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full">Souscrire l'assurance</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {insurances.map((insurance) => (
              <Card key={insurance._id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Shield className="w-8 h-8 text-green-600" />
                      <div>
                        <div className="font-semibold">{insurance.policyNumber}</div>
                        <div className="text-sm text-muted-foreground">
                          {insurance.reservation.listing.title}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(insurance.reservation.startDate).toLocaleDateString()} - {new Date(insurance.reservation.endDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold">{insurance.premium.toFixed(2)}€</div>
                        <div className="text-sm text-muted-foreground">
                          Couverture: {insurance.coverageAmount.toFixed(0)}€
                        </div>
                      </div>
                      <Badge 
                        variant={insurance.status === 'active' ? 'default' : 
                               insurance.status === 'pending' ? 'secondary' : 'outline'}
                      >
                        {insurance.status === 'active' ? 'Active' : 
                         insurance.status === 'pending' ? 'En attente' : insurance.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex gap-2">
                      {insurance.coverageDetails.theft && (
                        <Badge variant="outline" className="text-xs">Vol</Badge>
                      )}
                      {insurance.coverageDetails.damage && (
                        <Badge variant="outline" className="text-xs">Dommages</Badge>
                      )}
                      {insurance.coverageDetails.liability && (
                        <Badge variant="outline" className="text-xs">Responsabilité</Badge>
                      )}
                      {insurance.coverageDetails.cancellation && (
                        <Badge variant="outline" className="text-xs">Annulation</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {performance && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Comparaison avec la concurrence</CardTitle>
                  <CardDescription>
                    Vos performances par rapport aux autres loueurs de la région
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Prix moyen</span>
                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold">85€</span>
                        <span className="text-muted-foreground">vs {performance.competitorComparison.averagePrice}€ concurrents</span>
                        <Badge variant="default">-5%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Taux de réservation</span>
                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold">{performance.bookingRate}%</span>
                        <span className="text-muted-foreground">vs {performance.competitorComparison.bookingRate}% concurrents</span>
                        <Badge variant="default">+{performance.bookingRate - performance.competitorComparison.bookingRate}%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Note moyenne</span>
                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold">{performance.averageRating}/5</span>
                        <span className="text-muted-foreground">vs {performance.competitorComparison.averageRating}/5 concurrents</span>
                        <Badge variant="default">+{(performance.averageRating - performance.competitorComparison.averageRating).toFixed(1)}</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommandations d'optimisation</CardTitle>
                  <CardDescription>
                    Suggestions pour améliorer vos performances
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                      <div>
                        <div className="font-medium">Augmentez votre prix de 5-10%</div>
                        <div className="text-sm text-muted-foreground">
                          Votre taux de réservation est élevé, vous pouvez optimiser vos revenus
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div>
                        <div className="font-medium">Répondez plus rapidement</div>
                        <div className="text-sm text-muted-foreground">
                          Votre temps de réponse est de {performance.averageResponseTime}h, visez moins de 2h
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-green-500 mt-0.5" />
                      <div>
                        <div className="font-medium">Excellent taux de réservation</div>
                        <div className="text-sm text-muted-foreground">
                          Vous surperformez les concurrents de {performance.bookingRate - performance.competitorComparison.bookingRate}%
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LoueurAdvancedServices;
