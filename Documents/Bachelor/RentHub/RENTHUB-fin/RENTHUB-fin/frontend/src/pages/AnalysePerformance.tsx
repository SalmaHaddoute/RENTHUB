import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, TrendingDown, Star, Clock, DollarSign, Users, Target, Download, Calendar } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface PerformanceData {
  averageResponseTime: number;
  bookingRate: number;
  averageRating: number;
  totalRevenue: number;
  totalListings: number;
  totalReservations: number;
  competitorComparison: {
    averagePrice: number;
    averageRating: number;
    bookingRate: number;
  };
  monthlyStats: Array<{
    month: string;
    revenue: number;
    bookings: number;
    rating: number;
    responseTime: number;
    bookingRate: number;
  }>;
  listingPerformance: Array<{
    listingId: string;
    title: string;
    views: number;
    bookings: number;
    revenue: number;
    rating: number;
    conversionRate: number;
  }>;
}

const AnalysePerformance: React.FC = () => {
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  useEffect(() => {
    fetchPerformanceData();
  }, [selectedPeriod]);

  const fetchPerformanceData = async () => {
    try {
      // Mock data for demonstration
      const mockPerformance: PerformanceData = {
        averageResponseTime: 2.5,
        bookingRate: 78,
        averageRating: 4.6,
        totalRevenue: 15420,
        totalListings: 12,
        totalReservations: 89,
        competitorComparison: {
          averagePrice: 85,
          averageRating: 4.2,
          bookingRate: 65
        },
        monthlyStats: [
          { month: 'Jan', revenue: 12000, bookings: 15, rating: 4.5, responseTime: 2.8, bookingRate: 75 },
          { month: 'Fév', revenue: 13500, bookings: 18, rating: 4.6, responseTime: 2.5, bookingRate: 78 },
          { month: 'Mar', revenue: 15420, bookings: 22, rating: 4.7, responseTime: 2.2, bookingRate: 82 },
          { month: 'Avr', revenue: 14800, bookings: 20, rating: 4.6, responseTime: 2.3, bookingRate: 79 },
          { month: 'Mai', revenue: 16200, bookings: 24, rating: 4.8, responseTime: 2.1, bookingRate: 85 },
          { month: 'Juin', revenue: 17500, bookings: 26, rating: 4.9, responseTime: 1.9, bookingRate: 88 }
        ],
        listingPerformance: [
          { listingId: '1', title: 'Appartement Paris Centre', views: 450, bookings: 12, revenue: 3600, rating: 4.8, conversionRate: 2.7 },
          { listingId: '2', title: 'Studio Lyon', views: 320, bookings: 8, revenue: 2400, rating: 4.6, conversionRate: 2.5 },
          { listingId: '3', title: 'Maison Marseille', views: 280, bookings: 6, revenue: 2100, rating: 4.5, conversionRate: 2.1 },
          { listingId: '4', title: 'Loft Bordeaux', views: 390, bookings: 10, revenue: 3200, rating: 4.7, conversionRate: 2.6 }
        ]
      };
      setPerformance(mockPerformance);
    } catch (error) {
      console.error('Error fetching performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceColor = (value: number, average: number) => {
    if (value > average * 1.1) return 'text-green-600';
    if (value < average * 0.9) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getPerformanceIcon = (value: number, average: number) => {
    if (value > average * 1.1) return <TrendingUp className="w-4 h-4" />;
    if (value < average * 0.9) return <TrendingDown className="w-4 h-4" />;
    return <Target className="w-4 h-4" />;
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

  if (!performance) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Impossible de charger les données de performance</p>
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
          <h1 className="text-3xl font-bold mb-2">Analyse de Performance</h1>
          <p className="text-muted-foreground">Suivez vos performances et comparez-vous au marché</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de réservation</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.bookingRate}%</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {getPerformanceIcon(performance.bookingRate, performance.competitorComparison.bookingRate)}
                <span className={getPerformanceColor(performance.bookingRate, performance.competitorComparison.bookingRate)}>
                  vs {performance.competitorComparison.bookingRate}% marché
                </span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance.averageRating.toFixed(1)}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {getPerformanceIcon(performance.averageRating, performance.competitorComparison.averageRating)}
                <span className={getPerformanceColor(performance.averageRating, performance.competitorComparison.averageRating)}>
                  vs {performance.competitorComparison.averageRating.toFixed(1)} marché
                </span>
              </div>
            </CardContent>
          </Card>
          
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
              <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{performance.totalRevenue.toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">ce mois</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="listings">Performance par annonce</TabsTrigger>
            <TabsTrigger value="comparison">Comparaison marché</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Évolution mensuelle</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedPeriod('month')}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Mensuel
                </Button>
                <Button variant="outline" onClick={() => setSelectedPeriod('quarter')}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Trimestriel
                </Button>
                <Button>
                  <Download className="w-4 h-4 mr-2" />
                  Exporter
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenus mensuels</CardTitle>
                  <CardDescription>
                    Évolution de vos revenus sur 6 mois
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {performance.monthlyStats.map((stat, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{stat.month}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${(stat.revenue / 17500) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold">€{stat.revenue.toFixed(0)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Taux de réservation</CardTitle>
                  <CardDescription>
                    Pourcentage de vues converties en réservations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {performance.monthlyStats.map((stat, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{stat.month}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-muted rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full" 
                              style={{ width: `${stat.bookingRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold">{stat.bookingRate}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="listings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Performance par annonce
                </CardTitle>
                <CardDescription>
                  Analyse détaillée de chaque annonce
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performance.listingPerformance.map((listing, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold">{listing.title}</h3>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">{listing.views} vues</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Target className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">{listing.bookings} réservations</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm">{listing.rating.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">€{listing.revenue.toFixed(0)}</div>
                          <div className="text-sm text-muted-foreground">revenus</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">Taux de conversion</div>
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-muted rounded-full h-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full" 
                                style={{ width: `${listing.conversionRate}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-bold">{listing.conversionRate}%</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">Performance</div>
                          <Badge className={listing.conversionRate > 2.5 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {listing.conversionRate > 2.5 ? 'Excellent' : 'Bon'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Comparaison avec le marché
                </CardTitle>
                <CardDescription>
                  Comparez vos performances avec la moyenne du marché
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Votre Prix Moyen</div>
                    <div className="text-2xl font-bold text-green-600">€85</div>
                    <div className="text-sm text-muted-foreground">vs marché: €90</div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <TrendingDown className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-600">-5.6%</span>
                    </div>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Votre Note Moyenne</div>
                    <div className="text-2xl font-bold text-green-600">{performance.averageRating.toFixed(1)}</div>
                    <div className="text-sm text-muted-foreground">vs marché: {performance.competitorComparison.averageRating.toFixed(1)}</div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-600">+9.5%</span>
                    </div>
                  </div>
                  <div className="text-center p-6 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Votre Taux de Réservation</div>
                    <div className="text-2xl font-bold text-green-600">{performance.bookingRate}%</div>
                    <div className="text-sm text-muted-foreground">vs marché: {performance.competitorComparison.bookingRate}%</div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-600">+20%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-6 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-4">Recommandations</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Vos tarifs sont compétitifs, vous pourriez augmenter légèrement vos prix</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Votre taux de réservation est excellent, continuez ainsi</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm">Réduisez votre temps de réponse pour encore plus de réservations</span>
                    </div>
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

export default AnalysePerformance;
