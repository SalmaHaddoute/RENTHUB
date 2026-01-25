import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, TrendingUp, Users, Calendar, DollarSign, Activity, BarChart3 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => void })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface HeatmapData {
  _id: string;
  count: number;
  totalRevenue: number;
  lat?: number;
  lng?: number;
  region: string;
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

const AdminHeatmapWithMap: React.FC = () => {
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [regionStats, setRegionStats] = useState<RegionStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [mapCenter] = useState<[number, number]>([48.8566, 2.3522]); // Paris
  const [mapZoom] = useState(6);

  useEffect(() => {
    fetchHeatmapData();
    fetchRegionStats(selectedPeriod);
  }, [selectedPeriod]);

  const fetchHeatmapData = async () => {
    try {
      const response = await fetch('/api/analytics/heatmap', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      
      // Add coordinates for demonstration (in real app, these would come from the API)
      const dataWithCoords = data.map((item: HeatmapData, index: number) => ({
        ...item,
        lat: 48.8566 + (Math.random() - 0.5) * 10, // Random coordinates around France
        lng: 2.3522 + (Math.random() - 0.5) * 10,
        region: item._id
      }));
      
      setHeatmapData(dataWithCoords);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegionStats = async (period: string) => {
    try {
      const response = await fetch(`/api/analytics/regions?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setRegionStats(data);
    } catch (error) {
      console.error('Error fetching region stats:', error);
    }
  };

  const getHeatmapColor = (count: number) => {
    if (count === 0) return '#f3f4f6';
    if (count < 5) return '#dbeafe';
    if (count < 10) return '#bfdbfe';
    if (count < 20) return '#93c5fd';
    if (count < 50) return '#60a5fa';
    return '#3b82f6';
  };

  const getHeatmapOpacity = (count: number) => {
    if (count === 0) return 0.1;
    if (count < 5) return 0.2;
    if (count < 10) return 0.3;
    if (count < 20) return 0.4;
    if (count < 50) return 0.6;
    return 0.8;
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
          <p className="text-muted-foreground">Zones géographiques les plus actives avec carte interactive</p>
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
        <Tabs defaultValue="map" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="map">Carte interactive</TabsTrigger>
            <TabsTrigger value="regions">Statistiques par région</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Carte de chaleur des réservations
                </CardTitle>
                <CardDescription>
                  Visualisation interactive des zones les plus actives
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[600px] w-full rounded-lg overflow-hidden border">
                  <MapContainer 
                    center={mapCenter} 
                    zoom={mapZoom} 
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    
                    {heatmapData.map((location, index) => (
                      <React.Fragment key={index}>
                        {/* Circle for heatmap effect */}
                        <Circle
                          center={[location.lat || 48.8566, location.lng || 2.3522]}
                          radius={Math.sqrt(location.count) * 5000}
                          fillColor={getHeatmapColor(location.count)}
                          fillOpacity={getHeatmapOpacity(location.count)}
                          stroke={false}
                        />
                        
                        {/* Marker for location */}
                        <Marker 
                          position={[location.lat || 48.8566, location.lng || 2.3522]}
                        >
                          <Popup>
                            <div className="p-2">
                              <h3 className="font-bold text-lg">{location.region}</h3>
                              <p className="text-sm text-muted-foreground">Réservations: {location.count}</p>
                              <p className="text-sm text-muted-foreground">Revenus: €{location.totalRevenue.toFixed(2)}</p>
                              <Badge className="mt-2" style={{ backgroundColor: getHeatmapColor(location.count) }}>
                                {location.count < 5 ? 'Faible activité' : 
                                 location.count < 20 ? 'Activité moyenne' : 
                                 location.count < 50 ? 'Forte activité' : 'Très forte activité'}
                              </Badge>
                            </div>
                          </Popup>
                        </Marker>
                      </React.Fragment>
                    ))}
                  </MapContainer>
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

export default AdminHeatmapWithMap;
