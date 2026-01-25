import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Mic, MapPin, Shield, Gift, Share2, Trophy, Star, Navigation, Search, Target, Zap, Award, Heart } from 'lucide-react';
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


const LocataireAdvancedFeatures: React.FC = () => {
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
      // Fallback: copy to clipboard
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
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Fonctionnalités avancées</h1>
          <p className="text-muted-foreground">Recherche vocale, GPS, assurance et programme fidélité</p>
        </div>
      </div>

      {/* Loyalty Program Overview */}
      {loyaltyProgram && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              <div className="flex items-center gap-2">
                <Badge className={getTierColor(loyaltyProgram.tier)}>
                  {loyaltyProgram.tier.toUpperCase()}
                </Badge>
              </div>
              <Progress value={getTierProgress(loyaltyProgram)} className="mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Réservations</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loyaltyProgram.totalReservations}</div>
              <p className="text-xs text-muted-foreground">
                Total depuis l'inscription
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dépenses totales</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loyaltyProgram.totalSpent.toFixed(0)}€</div>
              <p className="text-xs text-muted-foreground">
                Ce mois-ci
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="search" className="space-y-4">
        <TabsList>
          <TabsTrigger value="search">Recherche avancée</TabsTrigger>
          <TabsTrigger value="loyalty">Programme fidélité</TabsTrigger>
          <TabsTrigger value="insurance">Assurance</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          <div className="grid gap-6">
            {/* Voice Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Recherche vocale
                </CardTitle>
                <CardDescription>
                  Cherchez des annonces en utilisant votre voix
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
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
                  <span className="text-sm text-muted-foreground">
                    Dites "cherche un appartement à Paris" ou "montre les voitures disponibles"
                  </span>
                </div>
                
                {voiceCommands.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-medium">Commandes récentes:</h4>
                    {voiceCommands.slice(-3).map((cmd, index) => (
                      <div key={index} className="text-sm p-2 bg-gray-50 rounded">
                        "{cmd.command}" - {cmd.timestamp}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* GPS Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="w-5 h-5" />
                  Recherche géolocalisée
                </CardTitle>
                <CardDescription>
                  Trouvez des annonces près de votre position actuelle
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Button
                    onClick={searchNearby}
                    disabled={!userLocation}
                    variant={useGPS ? 'default' : 'outline'}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    {userLocation ? 'Rechercher près de moi' : 'Activer la géolocalisation'}
                  </Button>
                  {userLocation && (
                    <span className="text-sm text-muted-foreground">
                      Position: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    Résultats de recherche
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {searchResults.map((result) => (
                      <div key={result._id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                          <div>
                            <div className="font-semibold">{result.title}</div>
                            <div className="text-sm text-muted-foreground">{result.location}</div>
                            <div className="text-sm text-muted-foreground">
                              {result.owner.firstName} {result.owner.lastName} • {result.owner.rating}/5
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-semibold">{result.price.toFixed(2)}€/jour</div>
                            {result.distance && (
                              <div className="text-sm text-muted-foreground">{result.distance.toFixed(1)} km</div>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => shareListing(result)}
                          >
                            <Share2 className="w-4 h-4 mr-2" />
                            Partager
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="loyalty" className="space-y-4">
          {loyaltyProgram && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Votre programme fidélité</CardTitle>
                  <CardDescription>
                    Gagnez des points à chaque réservation et bénéficiez d'avantages exclusifs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Niveau actuel</span>
                      <Badge className={getTierColor(loyaltyProgram.tier)}>
                        {loyaltyProgram.tier.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Prochain niveau</span>
                        <span>{loyaltyProgram.points}/{loyaltyProgram.nextTierPoints} points</span>
                      </div>
                      <Progress value={getTierProgress(loyaltyProgram)} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Récompenses disponibles</CardTitle>
                  <CardDescription>
                    Échangez vos points contre des réductions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">10€ de réduction</div>
                        <div className="text-sm text-muted-foreground">1000 points</div>
                      </div>
                      <Button
                        size="sm"
                        disabled={loyaltyProgram.points < 1000}
                        onClick={() => redeemPoints(1000)}
                      >
                        Échanger
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">25€ de réduction</div>
                        <div className="text-sm text-muted-foreground">2500 points</div>
                      </div>
                      <Button
                        size="sm"
                        disabled={loyaltyProgram.points < 2500}
                        onClick={() => redeemPoints(2500)}
                      >
                        Échanger
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">50€ de réduction</div>
                        <div className="text-sm text-muted-foreground">5000 points</div>
                      </div>
                      <Button
                        size="sm"
                        disabled={loyaltyProgram.points < 5000}
                        onClick={() => redeemPoints(5000)}
                      >
                        Échanger
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Historique des récompenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {loyaltyProgram.rewards.slice(-5).map((reward, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border-b">
                        <div>
                          <div className="font-medium">{reward.description}</div>
                          <div className="text-sm text-muted-foreground">
                            {reward.earnedFrom} • {new Date(reward.expiresAt || '').toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">+{reward.value} points</div>
                          {reward.isUsed && (
                            <Badge variant="outline" className="text-xs">Utilisé</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="insurance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Assurance intégrée
              </CardTitle>
              <CardDescription>
                Protégez vos réservations avec notre assurance partenaire
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Assurance Basique</h4>
                      <span className="text-lg font-bold">5€/réservation</span>
                    </div>
                    <ul className="text-sm space-y-1">
                      <li>• Protection contre le vol</li>
                      <li>• Annulation de dernière minute</li>
                      <li>• Jusqu'à 1000€ de couverture</li>
                    </ul>
                    <Button className="w-full mt-3" variant="outline">Souscrire</Button>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Assurance Premium</h4>
                      <span className="text-lg font-bold">10€/réservation</span>
                    </div>
                    <ul className="text-sm space-y-1">
                      <li>• Protection contre le vol et dommages</li>
                      <li>• Responsabilité civile</li>
                      <li>• Annulation flexible</li>
                      <li>• Jusqu'à 2500€ de couverture</li>
                    </ul>
                    <Button className="w-full mt-3">Souscrire</Button>
                  </div>
                  
                  <div className="p-4 border rounded-lg border-blue-200 bg-blue-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Assurance Complète</h4>
                      <span className="text-lg font-bold">15€/réservation</span>
                    </div>
                    <ul className="text-sm space-y-1">
                      <li>• Tous risques</li>
                      <li>• Franchise 0€</li>
                      <li>• Assistance 24/7</li>
                      <li>• Jusqu'à 5000€ de couverture</li>
                    </ul>
                    <Button className="w-full mt-3">Souscrire</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LocataireAdvancedFeatures;
