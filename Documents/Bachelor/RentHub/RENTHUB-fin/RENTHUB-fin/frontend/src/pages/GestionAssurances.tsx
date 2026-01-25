import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, CheckCircle, AlertCircle, Clock, DollarSign, FileText, Plus, Download, Building, Calendar } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface Insurance {
  _id: string;
  policyNumber: string;
  reservation: {
    listing: {
      title: string;
      address: string;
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
  createdAt: string;
  expiresAt: string;
}

const GestionAssurances: React.FC = () => {
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsurances();
  }, []);

  const fetchInsurances = async () => {
    try {
      // Mock data for demonstration
      const mockInsurances: Insurance[] = [
        {
          _id: '1',
          policyNumber: 'POL-2024-001',
          reservation: {
            listing: {
              title: 'Appartement Paris Centre',
              address: '75001 Paris, France'
            },
            startDate: '2024-01-15',
            endDate: '2024-01-20'
          },
          type: 'Complète',
          provider: 'AXA Assurance',
          coverageAmount: 50000,
          premium: 45,
          status: 'active',
          coverageDetails: {
            theft: true,
            damage: true,
            liability: true,
            cancellation: true
          },
          createdAt: '2024-01-10',
          expiresAt: '2024-01-25'
        },
        {
          _id: '2',
          policyNumber: 'POL-2024-002',
          reservation: {
            listing: {
              title: 'Studio Lyon',
              address: '69001 Lyon, France'
            },
            startDate: '2024-02-01',
            endDate: '2024-02-07'
          },
          type: 'Standard',
          provider: 'Generali',
          coverageAmount: 25000,
          premium: 32,
          status: 'active',
          coverageDetails: {
            theft: true,
            damage: true,
            liability: true,
            cancellation: false
          },
          createdAt: '2024-01-28',
          expiresAt: '2024-02-12'
        },
        {
          _id: '3',
          policyNumber: 'POL-2024-003',
          reservation: {
            listing: {
              title: 'Maison Marseille',
              address: '13001 Marseille, France'
            },
            startDate: '2024-03-10',
            endDate: '2024-03-17'
          },
          type: 'Premium',
          provider: 'Allianz',
          coverageAmount: 75000,
          premium: 68,
          status: 'pending',
          coverageDetails: {
            theft: true,
            damage: true,
            liability: true,
            cancellation: true
          },
          createdAt: '2024-03-05',
          expiresAt: '2024-03-22'
        }
      ];
      setInsurances(mockInsurances);
    } catch (error) {
      console.error('Error fetching insurances:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'expired': return <AlertCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'pending': return 'En attente';
      case 'expired': return 'Expirée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Premium': return 'bg-purple-100 text-purple-800';
      case 'Complète': return 'bg-blue-100 text-blue-800';
      case 'Standard': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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
          <h1 className="text-3xl font-bold mb-2">Gestion des Assurances</h1>
          <p className="text-muted-foreground">Protégez vos biens et vos locataires avec nos assurances</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total assurances</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{insurances.length}</div>
              <p className="text-xs text-muted-foreground">polices actives</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Couverture totale</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{insurances.reduce((sum, i) => sum + i.coverageAmount, 0).toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">protections actives</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Prime mensuelle</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{insurances.filter(i => i.status === 'active').reduce((sum, i) => sum + i.premium, 0).toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">ce mois</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{insurances.filter(i => i.status === 'pending').length}</div>
              <p className="text-xs text-muted-foreground">d'activation</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="all">Toutes</TabsTrigger>
            <TabsTrigger value="active">Actives</TabsTrigger>
            <TabsTrigger value="pending">En attente</TabsTrigger>
            <TabsTrigger value="options">Options</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Toutes les assurances</h2>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle assurance
              </Button>
            </div>

            <div className="space-y-4">
              {insurances.map((insurance, index) => (
                <div key={index} className="p-6 border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg">Police #{insurance.policyNumber}</h3>
                        <Badge className={getStatusColor(insurance.status)}>
                          {getStatusIcon(insurance.status)}
                          <span className="ml-1">{getStatusLabel(insurance.status)}</span>
                        </Badge>
                        <Badge className={getTypeColor(insurance.type)}>
                          {insurance.type}
                        </Badge>
                      </div>
                      <div className="text-lg font-bold mb-1">{insurance.provider}</div>
                      <div className="text-sm text-muted-foreground">{insurance.reservation.listing.title}</div>
                      <div className="text-sm text-muted-foreground">{insurance.reservation.listing.address}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">€{insurance.coverageAmount.toFixed(0)}</div>
                      <div className="text-sm text-muted-foreground">couverture</div>
                      <div className="text-lg font-bold text-blue-600 mt-2">€{insurance.premium.toFixed(0)}</div>
                      <div className="text-sm text-muted-foreground">prime/mois</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Période de couverture</div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          du {new Date(insurance.reservation.startDate).toLocaleDateString()} 
                          au {new Date(insurance.reservation.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Validité de la police</div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          jusqu'au {new Date(insurance.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <div className="text-sm font-medium mb-3">Couvertures incluses:</div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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

                  <div className="flex items-center gap-3 mt-4">
                    <Button size="sm" variant="outline">
                      <FileText className="w-4 h-4 mr-1" />
                      Voir détails
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-1" />
                      Télécharger PDF
                    </Button>
                    {insurance.status === 'pending' && (
                      <Button size="sm">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Activer
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="active" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Assurances actives
                </CardTitle>
                <CardDescription>
                  Vos polices d'assurance actuellement en vigueur
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insurances.filter(i => i.status === 'active').map((insurance, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-bold">#{insurance.policyNumber}</div>
                        <div className="text-sm text-muted-foreground">{insurance.reservation.listing.title}</div>
                        <div className="text-lg font-bold mt-1">{insurance.provider}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">€{insurance.coverageAmount.toFixed(0)}</div>
                        <div className="text-sm text-muted-foreground">couverture</div>
                        <div className="text-lg font-bold text-blue-600 mt-2">€{insurance.premium.toFixed(0)}</div>
                        <div className="text-sm text-muted-foreground">prime/mois</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Assurances en attente
                </CardTitle>
                <CardDescription>
                  Polices en attente d'activation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insurances.filter(i => i.status === 'pending').map((insurance, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-bold">#{insurance.policyNumber}</div>
                        <div className="text-sm text-muted-foreground">{insurance.reservation.listing.title}</div>
                        <div className="text-lg font-bold mt-1">{insurance.provider}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button size="sm">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Activer
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="w-4 h-4 mr-1" />
                          Voir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="options" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Options d'assurance
                </CardTitle>
                <CardDescription>
                  Comparez et choisissez la meilleure assurance pour vos besoins
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 border rounded-lg">
                    <div className="text-lg font-bold mb-2">Standard</div>
                    <div className="text-2xl font-bold text-blue-600 mb-4">€32/mois</div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Vol</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Dommages</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Responsabilité civile</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <AlertCircle className="w-4 h-4" />
                        <span>Annulation</span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Couverture jusqu'à €25,000
                    </div>
                    <Button className="w-full">Choisir</Button>
                  </div>

                  <div className="p-6 border rounded-lg border-blue-500 bg-blue-50">
                    <div className="text-lg font-bold mb-2">Complète</div>
                    <div className="text-2xl font-bold text-blue-600 mb-4">€45/mois</div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Vol</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Dommages</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Responsabilité civile</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Annulation</span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Couverture jusqu'à €50,000
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 mb-4">Recommandé</Badge>
                    <Button className="w-full">Choisir</Button>
                  </div>

                  <div className="p-6 border rounded-lg">
                    <div className="text-lg font-bold mb-2">Premium</div>
                    <div className="text-2xl font-bold text-blue-600 mb-4">€68/mois</div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Vol</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Dommages</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Responsabilité civile</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Annulation</span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Couverture jusqu'à €75,000
                    </div>
                    <Button className="w-full" variant="outline">Choisir</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default GestionAssurances;
