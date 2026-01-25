import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  FileText, 
  Shield, 
  TrendingUp, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  BarChart3, 
  Star, 
  Clock, 
  DollarSign,
  Award,
  Zap,
  Target,
  Users,
  Calendar,
  Package
} from 'lucide-react';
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

const LoueurAdvancedServicesEnhanced: React.FC = () => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-4 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-full shadow-xl border border-purple-100">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Services Avancés
              </h1>
              <p className="text-gray-600 font-medium">Gérez votre activité avec nos outils professionnels</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{contracts.length}</div>
              <div className="text-sm text-gray-600">Contrats actifs</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{insurances.length}</div>
              <div className="text-sm text-gray-600">Assurances actives</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{performance?.averageRating.toFixed(1) || '4.6'}</div>
              <div className="text-sm text-gray-600">Note moyenne</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">€{performance?.totalRevenue.toFixed(0) || '15.4K'}</div>
              <div className="text-sm text-gray-600">Revenus totaux</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Services */}
        <Tabs defaultValue="contracts" className="space-y-8">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 lg:w-[600px] mx-auto">
            <TabsTrigger value="contracts" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Contrats Digitaux
            </TabsTrigger>
            <TabsTrigger value="insurance" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white">
              <Shield className="w-4 h-4 mr-2" />
              Assurance Location
            </TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analyse Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="contracts" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  Contrats Numériques avec Signature Électronique
                </CardTitle>
                <CardDescription className="text-purple-100">
                  Créez, gérez et signez des contrats de location en toute sécurité
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <Button 
                    size="lg" 
                    onClick={() => setShowContractDialog(true)}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-4 text-lg"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Créer un Nouveau Contrat
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {contracts.map((contract, index) => (
                    <div key={index} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="font-bold text-lg text-gray-800">#{contract.contractNumber}</div>
                          <div className="text-sm text-gray-600">{contract.reservation.listing.title}</div>
                          <div className="text-xs text-gray-500">
                            {contract.reservation.owner.firstName} {contract.reservation.owner.lastName} → {contract.reservation.renter.firstName} {contract.reservation.renter.lastName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">{contract.totalPrice.toFixed(0)}€</div>
                          <div className="text-sm text-gray-500">du {new Date(contract.startDate).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={contract.status === 'signed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {contract.status === 'signed' ? '✅ Signé' : '⏳ En attente'}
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

          <TabsContent value="insurance" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6" />
                  </div>
                  Assurance Location Complète
                </CardTitle>
                <CardDescription className="text-green-100">
                  Protégez vos biens et votre tranquillité d'esprit
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <Button 
                    size="lg" 
                    onClick={() => setShowInsuranceDialog(true)}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 text-lg"
                  >
                    <Shield className="w-5 h-5 mr-2" />
                    Souscrire une Assurance
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {insurances.map((insurance, index) => (
                    <div key={index} className="p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <div className="font-bold text-lg text-gray-800">Police #{insurance.policyNumber}</div>
                          <div className="text-sm text-gray-600">{insurance.type}</div>
                        </div>
                        <Badge className={insurance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {insurance.status === 'active' ? '✅ Active' : '⏸ Inactive'}
                        </Badge>
                      </div>
                      <div className="text-lg font-bold text-blue-600 mb-2">{insurance.provider}</div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Couverture:</span>
                          <span className="font-bold">{insurance.coverageAmount.toFixed(0)}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Prime mensuelle:</span>
                          <span className="font-bold">{insurance.premium.toFixed(0)}€</span>
                        </div>
                      </div>
                      <div className="mt-4 p-4 bg-white rounded-lg">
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

          <TabsContent value="performance" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  Analyse de Performance Avancée
                </CardTitle>
                <CardDescription className="text-orange-100">
                  Comparez vos performances avec le marché et optimisez vos revenus
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {performance && (
                  <div className="space-y-8">
                    {/* Performance Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                        <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-gray-800">{performance.averageResponseTime}h</div>
                        <div className="text-sm text-gray-600">Temps de réponse moyen</div>
                      </div>
                      
                      <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                        <Target className="w-8 h-8 text-green-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-gray-800">{performance.bookingRate}%</div>
                        <div className="text-sm text-gray-600">Taux de réservation</div>
                      </div>
                      
                      <div className="text-center p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                        <Star className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-gray-800">{performance.averageRating.toFixed(1)}</div>
                        <div className="text-sm text-gray-600">Note moyenne</div>
                      </div>
                      
                      <div className="text-center p-6 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl">
                        <DollarSign className="w-8 h-8 text-red-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-gray-800">€{performance.totalRevenue.toFixed(0)}</div>
                        <div className="text-sm text-gray-600">Revenus totaux</div>
                      </div>
                    </div>

                    {/* Competitor Comparison */}
                    <div className="p-6 bg-gradient-to-r from-gray-50 to-slate-100 rounded-xl">
                      <h3 className="text-xl font-bold mb-6 text-center text-gray-800">📊 Comparaison avec la Concurrence</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <div className="text-sm text-gray-600 mb-2">Votre Prix Moyen</div>
                          <div className="text-2xl font-bold text-green-600">€85</div>
                          <div className="text-sm text-gray-500">vs marché: €90</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <div className="text-sm text-gray-600 mb-2">Votre Note Moyenne</div>
                          <div className="text-2xl font-bold text-blue-600">{performance.averageRating.toFixed(1)}</div>
                          <div className="text-sm text-gray-500">vs marché: {performance.competitorComparison.averageRating.toFixed(1)}</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <div className="text-sm text-gray-600 mb-2">Votre Taux de Réservation</div>
                          <div className="text-2xl font-bold text-purple-600">{performance.bookingRate}%</div>
                          <div className="text-sm text-gray-500">vs marché: {performance.competitorComparison.bookingRate}%</div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center gap-4 mt-8">
                      <Button size="lg" className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white">
                        <Download className="w-5 h-5 mr-2" />
                        Télécharger le Rapport Complet
                      </Button>
                      <Button size="lg" variant="outline">
                        <Award className="w-5 h-5 mr-2" />
                        Optimisations Recommandées
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default LoueurAdvancedServicesEnhanced;
