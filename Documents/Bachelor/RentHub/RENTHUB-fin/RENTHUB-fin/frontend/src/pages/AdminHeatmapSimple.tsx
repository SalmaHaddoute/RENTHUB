import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, TrendingUp, Users, Calendar, DollarSign, Activity, BarChart3 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface HeatmapData {
  _id: string;
  count: number;
  totalRevenue: number;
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

const AdminHeatmapSimple: React.FC = () => {
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [regionStats, setRegionStats] = useState<RegionStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  useEffect(() => {
    fetchHeatmapData();
    fetchRegionStats(selectedPeriod);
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

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-gray-100';
    if (count < 5) return 'bg-blue-100';
    if (count < 10) return 'bg-blue-200';
    if (count < 20) return 'bg-blue-300';
    if (count < 50) return 'bg-blue-400';
    return 'bg-blue-500';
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
          <h1 className="text-3xl font-bold mb-2">Heatmap d'utilisation</h1>
          <p className="text-muted-foreground">Zones géographiques les plus actives</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Zones actives</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">247</div>
              <p className="text-xs text-muted-foreground">+12% ce mois</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">89%</div>
              <p className="text-xs text-muted-foreground">+5% ce mois</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisateurs actifs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15,423</div>
              <p className="text-xs text-muted-foreground">+8% ce mois</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus journaliers</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€45.2K</div>
              <p className="text-xs text-muted-foreground">+15% ce mois</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="heatmap" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
            <TabsTrigger value="regions">Statistiques par région</TabsTrigger>
          </TabsList>

          <TabsContent value="heatmap" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Carte de chaleur des réservations
                </CardTitle>
                <CardDescription>
                  Intensité des réservations par localisation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {heatmapData.map((location, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg text-center ${getHeatmapColor(location.count)}`}
                    >
                      <div className="font-semibold text-sm">{location._id}</div>
                      <div className="text-2xl font-bold">{location.count}</div>
                      <div className="text-xs">{location.totalRevenue.toFixed(0)}€</div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 flex items-center gap-4 text-sm">
                  <span>Intensité:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-100 rounded"></div>
                    <span>Aucune</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-100 rounded"></div>
                    <span>Faible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-200 rounded"></div>
                    <span>Moyenne</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-300 rounded"></div>
                    <span>Élevée</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-400 rounded"></div>
                    <span>Très élevée</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <span>Maximum</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regions" className="space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <span>Période:</span>
              <div className="flex gap-2">
                {['day', 'week', 'month'].map((period) => (
                  <Button
                    key={period}
                    variant={selectedPeriod === period ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPeriod(period)}
                  >
                    {period === 'day' ? 'Journalier' : period === 'week' ? 'Hebdomadaire' : 'Mensuel'}
                  </Button>
                ))}
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Évolution par région
                </CardTitle>
                <CardDescription>
                  Statistiques des réservations par région et période
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {regionStats.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="font-semibold">{stat._id.region}</div>
                          <div className="text-sm text-muted-foreground">{stat._id.period}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.reservations}</div>
                          <div className="text-xs text-muted-foreground">Réservations</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.revenue.toFixed(0)}€</div>
                          <div className="text-xs text-muted-foreground">Revenus</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">{stat.averagePrice.toFixed(0)}€</div>
                          <div className="text-xs text-muted-foreground">Prix moyen</div>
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

export default AdminHeatmapSimple;
