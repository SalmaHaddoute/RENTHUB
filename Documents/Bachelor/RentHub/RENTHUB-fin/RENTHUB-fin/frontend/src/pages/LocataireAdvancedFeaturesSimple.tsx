import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Mic, 
  MapPin, 
  Shield, 
  Gift, 
  Share2, 
  Trophy, 
  Star, 
  Navigation, 
  Search, 
  Target, 
  Zap, 
  Award, 
  Heart,
  Crown,
  Diamond
} from 'lucide-react';
import CleanVoiceSearch from '@/components/CleanVoiceSearch';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface LoyaltyProgram {
  _id: string;
  points: number;
  tier: string;
  totalReservations: number;
  totalSpent: number;
  rewards: Array<{
    type: string;
    value: number;
    description: string;
    earnedFrom: string;
    expiresAt?: string;
    isUsed: boolean;
  }>;
  nextTierPoints: number;
}

interface SearchResult {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  distance?: number;
  images: string[];
  owner: {
    firstName: string;
    lastName: string;
    rating: number;
  };
}

interface VoiceCommand {
  command: string;
  timestamp: string;
  result?: string;
}

const LocataireAdvancedFeaturesSimple: React.FC = () => {
  const [loyaltyProgram, setLoyaltyProgram] = useState<LoyaltyProgram | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [useGPS, setUseGPS] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoyaltyProgram();
    getUserLocation();
  }, []);

  const fetchLoyaltyProgram = async () => {
    try {
      const response = await fetch('/api/loyalty', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setLoyaltyProgram(data);
    } catch (error) {
      console.error('Error fetching loyalty program:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const searchNearby = async () => {
    if (!userLocation) {
      alert('Veuillez activer la géolocalisation');
      return;
    }

    try {
      const response = await fetch(`/api/search/nearby?lat=${userLocation.lat}&lng=${userLocation.lng}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error searching nearby:', error);
    }
  };

  const shareListing = (listing: SearchResult) => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Découvrez cette annonce sur RentHub: ${listing.title}`,
        url: `${window.location.origin}/listing/${listing._id}`
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/listing/${listing._id}`);
      alert('Lien copié dans le presse-papiers');
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'bg-orange-100 text-orange-800';
      case 'silver': return 'bg-gray-100 text-gray-800';
      case 'gold': return 'bg-yellow-100 text-yellow-800';
      case 'platinum': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return <Crown className="w-4 h-4" />;
      case 'silver': return <Diamond className="w-4 h-4" />;
      case 'gold': return <Trophy className="w-4 h-4" />;
      case 'platinum': return <Award className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  const getTierProgress = (loyalty: LoyaltyProgram) => {
    const tierThresholds = {
      bronze: { min: 0, max: 100 },
      silver: { min: 100, max: 500 },
      gold: { min: 500, max: 1000 },
      platinum: { min: 1000, max: 1000 }
    };
    
    const threshold = tierThresholds[loyalty.tier as keyof typeof tierThresholds];
    if (loyalty.tier === 'platinum') return 100;
    
    const progress = ((loyalty.points - threshold.min) / (threshold.max - threshold.min)) * 100;
    return Math.min(progress, 100);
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
          <h1 className="text-3xl font-bold mb-2">Fonctionnalités avancées</h1>
          <p className="text-muted-foreground">Recherche vocale, GPS, assurance et programme fidélité</p>
        </div>

        {/* Loyalty Program Overview */}
        {loyaltyProgram && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Points fidélité</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{loyaltyProgram.points}</div>
                <p className="text-xs text-muted-foreground">
                  {loyaltyProgram.nextTierPoints - loyaltyProgram.points} points pour le niveau suivant
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Niveau</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Badge className={getTierColor(loyaltyProgram.tier)}>
                    {getTierIcon(loyaltyProgram.tier)}
                    <span className="ml-1">{loyaltyProgram.tier.toUpperCase()}</span>
                  </Badge>
                </div>
                <Progress value={getTierProgress(loyaltyProgram)} className="h-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Réservations totales</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{loyaltyProgram.totalReservations}</div>
                <p className="text-xs text-muted-foreground">depuis votre inscription</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Récompenses disponibles</CardTitle>
                <Gift className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{loyaltyProgram.rewards.filter(r => !r.isUsed).length}</div>
                <p className="text-xs text-muted-foreground">à échanger</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Features */}
        <Tabs defaultValue="voice" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="voice">Recherche vocale</TabsTrigger>
            <TabsTrigger value="gps">Recherche GPS</TabsTrigger>
            <TabsTrigger value="loyalty">Programme fidélité</TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Recherche vocale intelligente
                </CardTitle>
                <CardDescription>
                  Trouvez votre logement idéal en utilisant simplement votre voix
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-4 p-6 bg-muted rounded-xl">
                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                      <Mic className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold mb-2">Commandes vocales disponibles</h3>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• "Cherche un appartement à Paris"</li>
                        <li>• "Montre les voitures disponibles"</li>
                        <li>• "Logement avec 3 chambres à Lyon"</li>
                        <li>• "Budget moins de 1000€ par mois"</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center mb-6">
                  <CleanVoiceSearch
                    onResult={(transcript) => {
                      setVoiceCommands(prev => [...prev, {
                        command: transcript,
                        timestamp: new Date().toISOString(),
                        result: 'Commande traitée'
                      }]);
                    }}
                    onError={(error) => {
                      console.error('Voice search error:', error);
                    }}
                    disabled={isListening}
                  />
                </div>
                
                {voiceCommands.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-semibold">Commandes récentes</h4>
                    {voiceCommands.slice(-3).map((cmd, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Mic className="w-5 h-5 text-primary" />
                          <div>
                            <div className="font-medium">"{cmd.command}"</div>
                            <div className="text-xs text-muted-foreground">{new Date(cmd.timestamp).toLocaleTimeString()}</div>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {cmd.result}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gps" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="w-5 h-5" />
                  Recherche GPS "Near Me Now"
                </CardTitle>
                <CardDescription>
                  Découvrez les annonces autour de votre position actuelle
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-4 p-6 bg-muted rounded-xl">
                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold mb-2">Recherche par proximité</h3>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Localisation automatique activée</li>
                        <li>• Rayon de recherche configurable</li>
                        <li>• Résultats triés par distance</li>
                        <li>• Navigation intégrée</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center mb-6">
                  <Button 
                    size="lg"
                    onClick={searchNearby}
                    disabled={!userLocation}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    {userLocation ? 'Rechercher autour de moi' : 'Activer la localisation'}
                  </Button>
                </div>
                
                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-semibold">Annonces à proximité</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {searchResults.map((listing, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="font-bold">{listing.title}</div>
                              <div className="text-sm text-muted-foreground">{listing.location}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold">{listing.price}€</div>
                              <div className="text-xs text-muted-foreground">{listing.distance} km</div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm">{listing.owner.rating}</span>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => shareListing(listing)}>
                              <Share2 className="w-4 h-4 mr-1" />
                              Partager
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="loyalty" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Programme fidélité
                </CardTitle>
                <CardDescription>
                  Gagnez des points et débloquez des récompenses exclusives
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loyaltyProgram && (
                  <div className="space-y-6">
                    {/* Tier Progress */}
                    <div className="text-center p-6 bg-muted rounded-xl">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        {getTierIcon(loyaltyProgram.tier)}
                        <div>
                          <h3 className="text-xl font-bold">Niveau {loyaltyProgram.tier.toUpperCase()}</h3>
                          <p className="text-muted-foreground">{loyaltyProgram.points} points fidélité</p>
                        </div>
                      </div>
                      <Progress value={getTierProgress(loyaltyProgram)} className="h-3 mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {loyaltyProgram.nextTierPoints - loyaltyProgram.points} points pour le niveau suivant
                      </p>
                    </div>

                    {/* Available Rewards */}
                    <div className="space-y-4">
                      <h4 className="font-semibold">Récompenses disponibles</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {loyaltyProgram.rewards.filter(r => !r.isUsed).map((reward, index) => (
                          <div key={index} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <div className="font-bold">{reward.description}</div>
                                <div className="text-sm text-muted-foreground">{reward.earnedFrom}</div>
                              </div>
                              <Badge className="bg-primary/10 text-primary">
                                {reward.value} points
                              </Badge>
                            </div>
                            <Button size="sm" className="w-full">
                              <Gift className="w-4 h-4 mr-1" />
                              Échanger
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Benefits */}
                    <div className="p-6 bg-muted rounded-xl">
                      <h4 className="font-semibold mb-4">Avantages de votre niveau</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                          <Zap className="w-5 h-5 text-primary" />
                          <span className="text-sm">Points bonus: +{loyaltyProgram.tier === 'platinum' ? '50%' : loyaltyProgram.tier === 'gold' ? '25%' : loyaltyProgram.tier === 'silver' ? '15%' : '10%'}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Heart className="w-5 h-5 text-red-500" />
                          <span className="text-sm">Réductions exclusives</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Crown className="w-5 h-5 text-yellow-500" />
                          <span className="text-sm">Accès prioritaire</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Shield className="w-5 h-5 text-blue-500" />
                          <span className="text-sm">Support dédié</span>
                        </div>
                      </div>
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

export default LocataireAdvancedFeaturesSimple;
