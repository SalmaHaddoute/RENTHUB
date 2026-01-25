import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  Sparkles,
  Rocket,
  Compass,
  Crown,
  Diamond,
  Flame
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

const LocataireAdvancedFeaturesEnhanced: React.FC = () => {
  const [loyaltyProgram, setLoyaltyProgram] = useState<LoyaltyProgram | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [useGPS, setUseGPS] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);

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

  const redeemPoints = async (points: number) => {
    try {
      const response = await fetch('/api/loyalty/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ points })
      });
      const data = await response.json();
      setShowRedeemDialog(false);
      fetchLoyaltyProgram();
      alert(`Points échangés avec succès: ${data.discountAmount}€ de réduction`);
    } catch (error) {
      console.error('Error redeeming points:', error);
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
      case 'bronze': return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white';
      case 'silver': return 'bg-gradient-to-r from-gray-400 to-gray-600 text-white';
      case 'gold': return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 'platinum': return 'bg-gradient-to-r from-purple-400 to-purple-600 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-gray-600 text-white';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return <Crown className="w-5 h-5" />;
      case 'silver': return <Diamond className="w-5 h-5" />;
      case 'gold': return <Trophy className="w-5 h-5" />;
      case 'platinum': return <Sparkles className="w-5 h-5" />;
      default: return <Award className="w-5 h-5" />;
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-4 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-full shadow-xl border border-purple-100">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Fonctionnalités Avancées
              </h1>
              <p className="text-gray-600 font-medium">Recherche vocale, GPS, assurance et programme fidélité</p>
            </div>
          </div>
        </div>

        {/* Loyalty Program Overview */}
        {loyaltyProgram && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{loyaltyProgram.points}</div>
                <div className="text-sm text-gray-600">
                  {loyaltyProgram.nextTierPoints - loyaltyProgram.points} points pour le niveau suivant
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Badge className={getTierColor(loyaltyProgram.tier)}>
                    {getTierIcon(loyaltyProgram.tier)}
                    <span className="ml-1">{loyaltyProgram.tier.toUpperCase()}</span>
                  </Badge>
                </div>
                <Progress value={getTierProgress(loyaltyProgram)} className="h-2" />
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{loyaltyProgram.totalReservations}</div>
                <div className="text-sm text-gray-600">Réservations totales</div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Gift className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{loyaltyProgram.rewards.filter(r => !r.isUsed).length}</div>
                <div className="text-sm text-gray-600">Récompenses disponibles</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Features */}
        <Tabs defaultValue="voice" className="space-y-8">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 lg:w-[700px] mx-auto">
            <TabsTrigger value="voice" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              <Mic className="w-4 h-4 mr-2" />
              Recherche Vocale
            </TabsTrigger>
            <TabsTrigger value="gps" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              <Compass className="w-4 h-4 mr-2" />
              Recherche GPS
            </TabsTrigger>
            <TabsTrigger value="loyalty" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
              <Trophy className="w-4 h-4 mr-2" />
              Programme Fidélité
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Mic className="w-6 h-6" />
                  </div>
                  Recherche Vocale Intelligente
                </CardTitle>
                <CardDescription className="text-blue-100">
                  Trouvez votre logement idéal en utilisant simplement votre voix
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-4 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                      <Mic className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-gray-800 mb-2">🎯 Commandes vocales disponibles</h3>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• "Cherche un appartement à Paris"</li>
                        <li>• "Montre les voitures disponibles"</li>
                        <li>• "Logement avec 3 chambres à Lyon"</li>
                        <li>• "Budget moins de 1000€ par mois"</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center mb-8">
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
                    <h4 className="text-lg font-bold text-gray-800">📝 Commandes récentes</h4>
                    {voiceCommands.slice(-3).map((cmd, index) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Mic className="w-5 h-5 text-blue-600" />
                            <div>
                              <div className="font-medium text-gray-800">"{cmd.command}"</div>
                              <div className="text-xs text-gray-500">{new Date(cmd.timestamp).toLocaleTimeString()}</div>
                            </div>
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            {cmd.result}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gps" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Compass className="w-6 h-6" />
                  </div>
                  Recherche GPS "Near Me Now"
                </CardTitle>
                <CardDescription className="text-green-100">
                  Découvrez les annonces autour de votre position actuelle
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-4 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center">
                      <MapPin className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-gray-800 mb-2">📍 Recherche par proximité</h3>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Localisation automatique activée</li>
                        <li>• Rayon de recherche configurable</li>
                        <li>• Résultats triés par distance</li>
                        <li>• Navigation intégrée</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center mb-8">
                  <Button 
                    size="lg"
                    onClick={searchNearby}
                    disabled={!userLocation}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 text-lg"
                  >
                    <Navigation className="w-5 h-5 mr-2" />
                    {userLocation ? '🔍 Rechercher autour de moi' : '📍 Activer la localisation'}
                  </Button>
                </div>
                
                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-bold text-gray-800">🏠 Annonces à proximité</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {searchResults.map((listing, index) => (
                        <div key={index} className="p-4 bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="font-bold text-gray-800">{listing.title}</div>
                              <div className="text-sm text-gray-600">{listing.location}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-green-600">{listing.price}€</div>
                              <div className="text-xs text-gray-500">{listing.distance} km</div>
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

          <TabsContent value="loyalty" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Trophy className="w-6 h-6" />
                  </div>
                  Programme Fidélité Premium
                </CardTitle>
                <CardDescription className="text-purple-100">
                  Gagnez des points et débloquez des récompenses exclusives
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {loyaltyProgram && (
                  <div className="space-y-8">
                    {/* Tier Progress */}
                    <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        {getTierIcon(loyaltyProgram.tier)}
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800">Niveau {loyaltyProgram.tier.toUpperCase()}</h3>
                          <p className="text-gray-600">{loyaltyProgram.points} points fidélité</p>
                        </div>
                      </div>
                      <Progress value={getTierProgress(loyaltyProgram)} className="h-3 mb-2" />
                      <p className="text-sm text-gray-600">
                        {loyaltyProgram.nextTierPoints - loyaltyProgram.points} points pour le niveau suivant
                      </p>
                    </div>

                    {/* Available Rewards */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-bold text-gray-800">🎁 Récompenses disponibles</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {loyaltyProgram.rewards.filter(r => !r.isUsed).map((reward, index) => (
                          <div key={index} className="p-4 bg-gradient-to-r from-white to-purple-50 rounded-xl border border-purple-100 hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <div className="font-bold text-gray-800">{reward.description}</div>
                                <div className="text-sm text-gray-600">{reward.earnedFrom}</div>
                              </div>
                              <Badge className="bg-purple-100 text-purple-800">
                                {reward.value} points
                              </Badge>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => redeemPoints(reward.value)}
                              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                            >
                              <Gift className="w-4 h-4 mr-1" />
                              Échanger
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Benefits */}
                    <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                      <h4 className="text-lg font-bold text-gray-800 mb-4">🌟 Avantages de votre niveau</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                          <Flame className="w-5 h-5 text-orange-600" />
                          <span className="text-sm text-gray-700">Points bonus: +{loyaltyProgram.tier === 'platinum' ? '50%' : loyaltyProgram.tier === 'gold' ? '25%' : loyaltyProgram.tier === 'silver' ? '15%' : '10%'}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Sparkles className="w-5 h-5 text-purple-600" />
                          <span className="text-sm text-gray-700">Réductions exclusives</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Crown className="w-5 h-5 text-yellow-600" />
                          <span className="text-sm text-gray-700">Accès prioritaire</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Heart className="w-5 h-5 text-red-600" />
                          <span className="text-sm text-gray-700">Support dédié</span>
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

export default LocataireAdvancedFeaturesEnhanced;
