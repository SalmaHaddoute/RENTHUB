import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

const LoueurAdvancedServicesSimple: React.FC = () => {
  const [contracts, setContracts] = useState<DigitalContract[]>([]);
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);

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
          <h1 className="text-3xl font-bold mb-2">Services avancés</h1>
          <p className="text-muted-foreground">Gérez votre activité avec nos outils professionnels</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contrats actifs</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contracts.length}</div>
              <p className="text-xs text-muted-foreground">ce mois</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assurances actives</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{insurances.length}</div>
              <p className="text-xs text-muted-foreground">biens protégés</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance?.averageRating.toFixed(1) || '4.6'}</div>
              <p className="text-xs text-muted-foreground">sur 5</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{performance?.totalRevenue.toFixed(0) || '15.4K'}</div>
              <p className="text-xs text-muted-foreground">ce mois</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Services */}
        <Tabs defaultValue="contracts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="contracts">Contrats digitaux</TabsTrigger>
            <TabsTrigger value="insurance">Assurance location</TabsTrigger>
            <TabsTrigger value="performance">Analyse performance</TabsTrigger>
          </TabsList>

          <TabsContent value="contracts" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Contrats numériques</h2>
              <Button>
                <FileText className="w-4 h-4 mr-2" />
                Créer un contrat
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Contrats avec signature électronique
                </CardTitle>
                <CardDescription>
                  Créez, gérez et signez des contrats de location en toute sécurité
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contracts.map((contract, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="font-bold">#{contract.contractNumber}</div>
                          <div className="text-sm text-muted-foreground">{contract.reservation.listing.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {contract.reservation.owner.firstName} {contract.reservation.owner.lastName} → {contract.reservation.renter.firstName} {contract.reservation.renter.lastName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{contract.reservation.totalPrice.toFixed(0)}€</div>
                          <div className="text-sm text-muted-foreground">du {new Date(contract.reservation.startDate).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={contract.status === 'signed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {contract.status === 'signed' ? 'Signé' : 'En attente'}
                        </Badge>
                        {contract.pdfUrl && (
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 mr-1" />
                            PDF
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insurance" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Assurance location</h2>
              <Button>
                <Shield className="w-4 h-4 mr-2" />
                Souscrire une assurance
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Assurance complète pour vos biens
                </CardTitle>
                <CardDescription>
                  Protégez vos biens et votre tranquillité d'esprit
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insurances.map((insurance, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <div className="font-bold">Police #{insurance.policyNumber}</div>
                          <div className="text-sm text-muted-foreground">{insurance.type}</div>
                        </div>
                        <Badge className={insurance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {insurance.status === 'active' ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="text-lg font-bold mb-2">{insurance.provider}</div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Couverture:</span>
                          <span className="font-bold">{insurance.coverageAmount.toFixed(0)}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Prime mensuelle:</span>
                          <span className="font-bold">{insurance.premium.toFixed(0)}€</span>
                        </div>
                      </div>
                      <div className="mt-4 p-4 bg-muted rounded-lg">
                        <div className="text-sm font-medium mb-2">Couvertures incluses:</div>
                        <div className="grid grid-cols-2 gap-2">
                          {insurance.coverageDetails.theft && (
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>Vol</span>
                            </div>
                          )}
                          {insurance.coverageDetails.damage && (
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>Dommages</span>
                            </div>
                          )}
                          {insurance.coverageDetails.liability && (
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>Responsabilité civile</span>
                            </div>
                          )}
                          {insurance.coverageDetails.cancellation && (
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>Annulation</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Analyse de performance</h2>
              <Button>
                <Download className="w-4 h-4 mr-2" />
                Télécharger le rapport
              </Button>
            </div>
            
            {performance && (
              <div className="space-y-6">
                {/* Performance Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Temps de réponse</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{performance.averageResponseTime}h</div>
                      <p className="text-xs text-muted-foreground">moyen</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Taux de réservation</CardTitle>
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{performance.bookingRate}%</div>
                      <p className="text-xs text-muted-foreground">des visiteurs</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
                      <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{performance.averageRating.toFixed(1)}</div>
                      <p className="text-xs text-muted-foreground">sur 5</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">€{performance.totalRevenue.toFixed(0)}</div>
                      <p className="text-xs text-muted-foreground">ce mois</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Competitor Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Comparaison avec la concurrence
                    </CardTitle>
                    <CardDescription>
                      Comparez vos performances avec le marché
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-sm text-muted-foreground mb-2">Votre Prix Moyen</div>
                        <div className="text-2xl font-bold text-green-600">€85</div>
                        <div className="text-sm text-muted-foreground">vs marché: €90</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-sm text-muted-foreground mb-2">Votre Note Moyenne</div>
                        <div className="text-2xl font-bold text-blue-600">{performance.averageRating.toFixed(1)}</div>
                        <div className="text-sm text-muted-foreground">vs marché: {performance.competitorComparison.averageRating.toFixed(1)}</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-sm text-muted-foreground mb-2">Votre Taux de Réservation</div>
                        <div className="text-2xl font-bold text-purple-600">{performance.bookingRate}%</div>
                        <div className="text-sm text-muted-foreground">vs marché: {performance.competitorComparison.bookingRate}%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default LoueurAdvancedServicesSimple;
