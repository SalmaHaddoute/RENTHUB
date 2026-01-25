import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, TrendingUp, Users, Calendar, DollarSign, Activity, BarChart3, Map } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface HeatmapData {
  _id: string;
  count: number;
  totalRevenue: number;
  latitude?: number;
  longitude?: number;
}

interface RegionStats {
  _id: {
    region: string;
    period: string;
  };
  reservations: number;
  revenue: number;
  averagePrice: number;
}

interface Listing {
  _id: string;
  title: string;
  location: string;
  address?: string;
  price: number;
  latitude?: number;
  longitude?: number;
  reservations?: any[];
}

const AdminHeatmap: React.FC = () => {
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [regionStats, setRegionStats] = useState<RegionStats[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [mapCenter, setMapCenter] = useState({ lat: 48.8566, lng: 2.352 });
  const [mapZoom, setMapZoom] = useState(5);

  useEffect(() => {
    fetchHeatmapData();
    fetchRegionStats(selectedPeriod);
    fetchListings();
  }, [selectedPeriod]);

  const fetchHeatmapData = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        setHeatmapData([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/analytics/heatmap', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error('Failed to fetch heatmap data');
        setHeatmapData([]);
      } else {
        const data = await response.json();
        setHeatmapData(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      setHeatmapData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegionStats = async (period: string) => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        setRegionStats([]);
        return;
      }

      const response = await fetch(`http://localhost:5000/api/analytics/regions?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error('Failed to fetch region stats');
        setRegionStats([]);
      } else {
        const data = await response.json();
        setRegionStats(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching region stats:', error);
      setRegionStats([]);
    }
  };

  const fetchListings = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        setListings([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/listings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error('Failed to fetch listings');
        setListings([]);
      } else {
        const data = await response.json();
        setListings(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      setListings([]);
    }
  };

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-gray-100';
    if (count < 5) return 'bg-green-200';
    if (count < 10) return 'bg-green-400';
    if (count < 20) return 'bg-yellow-400';
    if (count < 50) return 'bg-orange-400';
    return 'bg-red-500';
  };

  const calculateStats = () => {
    const totalZones = heatmapData.length;
    const totalReservations = heatmapData.reduce((sum, item) => sum + item.count, 0);
    const totalRevenue = heatmapData.reduce((sum, item) => sum + item.totalRevenue, 0);
    const avgOccupancy = totalZones > 0 ? Math.round((totalReservations / (totalZones * 30)) * 100) : 0; // Assuming 30 days per month
    
    return {
      totalZones,
      avgOccupancy,
      totalReservations,
      totalRevenue
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-blue-100">
            <MapPin className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Heatmap Géographique
              </h1>
              <p className="text-gray-600 font-medium">Visualisation en temps réel des zones les plus actives</p>
            </div>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{stats.totalZones}</div>
              <div className="text-sm text-gray-600">Zones actives</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{stats.avgOccupancy}%</div>
              <div className="text-sm text-gray-600">Taux d'occupation</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">{stats.totalReservations}</div>
              <div className="text-sm text-gray-600">Réservations totales</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-800">€{(stats.totalRevenue / 1000).toFixed(1)}K</div>
              <div className="text-sm text-gray-600">Revenus totaux</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="heatmap" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px] mx-auto">
            <TabsTrigger value="heatmap" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              <MapPin className="w-4 h-4 mr-2" />
              Heatmap Interactif
            </TabsTrigger>
            <TabsTrigger value="regions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Statistiques Détaillées
            </TabsTrigger>
          </TabsList>

          <TabsContent value="heatmap" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                  Carte de Chaleur des Réservations
                </CardTitle>
                <CardDescription className="text-blue-100">
                  Visualisation en temps réel de l'intensité des réservations par localisation
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {/* Interactive Map Section */}
                <div className="mb-8">
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                    <div className="flex items-center gap-4 mb-4">
                      <Map className="w-6 h-6 text-blue-600" />
                      <h3 className="text-lg font-bold text-gray-800">Carte Interactive des Annonces</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-sm text-gray-600 mb-2">Annonces totales</div>
                        <div className="text-2xl font-bold text-blue-600">{listings.length}</div>
                      </div>
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-sm text-gray-600 mb-2">Zones avec réservations</div>
                        <div className="text-2xl font-bold text-green-600">{heatmapData.length}</div>
                      </div>
                    </div>
                    
                    {/* Simple Map Visualization */}
                    <div className="mt-4 bg-white rounded-lg p-6 shadow-sm">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {listings.slice(0, 12).map((listing, index) => (
                          <div
                            key={listing._id}
                            className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200 hover:shadow-md transition-all duration-300 hover:scale-105 cursor-pointer"
                            onClick={() => {
                              // Center map on listing location if coordinates available
                              if (listing.latitude && listing.longitude) {
                                setMapCenter({ lat: listing.latitude, lng: listing.longitude });
                                setMapZoom(12);
                              }
                            }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-blue-600" />
                              <div className="text-sm font-medium text-gray-800 truncate">
                                {listing.location}
                              </div>
                            </div>
                            <div className="text-xs text-gray-600 mb-1 truncate">
                              {listing.title}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-green-600">
                                €{listing.price}
                              </span>
                              <span className="text-xs text-gray-500">/jour</span>
                            </div>
                            {listing.reservations && listing.reservations.length > 0 && (
                              <div className="mt-2">
                                <Badge className="bg-green-100 text-green-800 text-xs">
                                  {listing.reservations.length} réservations
                                </Badge>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Heatmap Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {heatmapData.map((location, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-xl text-center transform transition-all duration-300 hover:scale-110 hover:shadow-lg ${getHeatmapColor(location.count)}`}
                    >
                      <div className="font-bold text-sm mb-2">{location._id}</div>
                      <div className="text-3xl font-bold mb-1">{location.count}</div>
                      <div className="text-xs font-medium">{location.totalRevenue.toFixed(0)}€</div>
                    </div>
                  ))}
                </div>
                
                {/* Enhanced Legend */}
                <div className="mt-8 p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                  <h3 className="text-lg font-bold mb-4 text-center">Légende d'Intensité</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-gray-100 rounded mb-2"></div>
                      <span className="text-xs font-medium">Aucune</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-green-200 rounded mb-2"></div>
                      <span className="text-xs font-medium">Faible</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-green-400 rounded mb-2"></div>
                      <span className="text-xs font-medium">Moyenne</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-yellow-400 rounded mb-2"></div>
                      <span className="text-xs font-medium">Élevée</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-orange-400 rounded mb-2"></div>
                      <span className="text-xs font-medium">Très élevée</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="w-6 h-6 bg-red-500 rounded mb-2"></div>
                      <span className="text-xs font-medium">Maximum</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regions" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  Évolution par Région
                </CardTitle>
                <CardDescription className="text-purple-100">
                  Analyse détaillée des performances par région et période
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {/* Period Selector */}
                <div className="flex items-center justify-center gap-4 mb-8">
                  <span className="text-lg font-medium text-gray-700">Période d'analyse:</span>
                  <div className="flex gap-3">
                    {['day', 'week', 'month'].map((period) => (
                      <Button
                        key={period}
                        variant={selectedPeriod === period ? 'default' : 'outline'}
                        size="lg"
                        onClick={() => setSelectedPeriod(period)}
                        className={selectedPeriod === period ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700' : ''}
                      >
                        {period === 'day' ? '📅 Journalier' : period === 'week' ? '📊 Hebdomadaire' : '📈 Mensuel'}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Region Stats */}
                <div className="space-y-4">
                  {regionStats.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="text-xl font-bold text-gray-800">{stat._id.region}</div>
                          <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full inline-block">{stat._id.period}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-8">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-blue-600">{stat.reservations}</div>
                          <div className="text-sm text-gray-600">Réservations</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-green-600">{stat.revenue.toFixed(0)}€</div>
                          <div className="text-sm text-gray-600">Revenus</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-purple-600">{stat.averagePrice.toFixed(0)}€</div>
                          <div className="text-sm text-gray-600">Prix moyen</div>
                        </div>
                      </div>
                    </div>
                  ))}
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

export default AdminHeatmap;
