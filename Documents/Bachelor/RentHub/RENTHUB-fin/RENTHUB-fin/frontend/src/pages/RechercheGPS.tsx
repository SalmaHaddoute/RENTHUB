import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Search, Clock, Star, Share2, Target, Zap } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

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

const RechercheGPS: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getUserLocation();
  }, []);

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
          alert('Impossible d\'obtenir votre localisation');
        }
      );
    } else {
      alert('La géolocalisation n\'est pas supportée par votre navigateur');
    }
  };

  const searchNearby = async () => {
    if (!userLocation) {
      alert('Veuillez activer la géolocalisation');
      return;
    }

    setIsSearching(true);
    setLoading(true);

    try {
      // Mock search results
      const mockResults: SearchResult[] = [
        {
          _id: '1',
          title: 'Appartement à 500m',
          description: 'Appartement moderne près de chez vous',
          price: 95,
          location: 'Paris, France',
          distance: 0.5,
          images: [],
          owner: {
            firstName: 'Pierre',
            lastName: 'Durand',
            rating: 4.7
          }
        },
        {
          _id: '2',
          title: 'Studio à 800m',
          description: 'Studio lumineux à proximité',
          price: 75,
          location: 'Paris, France',
          distance: 0.8,
          images: [],
          owner: {
            firstName: 'Sophie',
            lastName: 'Lefebvre',
            rating: 4.5
          }
        },
        {
          _id: '3',
          title: 'Maison à 1.2km',
          description: 'Maison avec jardin à courte distance',
          price: 150,
          location: 'Paris, France',
          distance: 1.2,
          images: [],
          owner: {
            firstName: 'Michel',
            lastName: 'Bernard',
            rating: 4.9
          }
        }
      ];
      
      // Simulate API delay
      setTimeout(() => {
        setSearchResults(mockResults);
        setIsSearching(false);
        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Error searching nearby:', error);
      setIsSearching(false);
      setLoading(false);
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recherche GPS</h1>
          <p className="text-muted-foreground">Découvrez les annonces autour de votre position actuelle</p>
        </div>

        {/* Location Status */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="w-5 h-5" />
              Votre position
            </CardTitle>
            <CardDescription>
              {userLocation ? 'Localisation activée' : 'Localisation non disponible'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className={`w-4 h-4 rounded-full ${userLocation ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <div>
                <div className="font-medium">
                  {userLocation ? 'Position détectée' : 'Position non détectée'}
                </div>
                <div className="text-sm text-muted-foreground">
                  {userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : 'Activez la géolocalisation'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Button */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Recherche autour de moi
            </CardTitle>
            <CardDescription>
              Trouvez les annonces à proximité de votre localisation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <Button
                size="lg"
                onClick={searchNearby}
                disabled={!userLocation || isSearching}
                className="px-8 py-4 text-lg"
              >
                <Navigation className="w-5 h-5 mr-2" />
                {isSearching ? 'Recherche en cours...' : 'Rechercher autour de moi'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Annonces à proximité
              </CardTitle>
              <CardDescription>
                {searchResults.length} annonces trouvées à proximité
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {searchResults.map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-lg transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div>
                        <div className="font-bold text-lg">{listing.title}</div>
                        <div className="text-sm text-muted-foreground">{listing.description}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{listing.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{listing.price}€</div>
                        <div className="text-sm text-muted-foreground">par nuit</div>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-sm">{listing.owner.rating}</span>
                          <span className="text-yellow-500">★</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Navigation className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium">{listing.distance} km</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {listing.distance < 1 ? 'À pied' : 'En transport'}
                          </span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => shareListing(listing)}>
                        <Share2 className="w-4 h-4 mr-1" />
                        Partager
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Conseils d'utilisation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm font-bold">1</span>
                </div>
                <div>
                  <div className="font-medium">Activez la géolocalisation</div>
                  <div className="text-sm text-muted-foreground">
                    Autorisez votre navigateur à accéder à votre position pour des résultats précis
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm font-bold">2</span>
                </div>
                <div>
                  <div className="font-medium">Filtrez par distance</div>
                  <div className="text-sm text-muted-foreground">
                    Les résultats sont triés par distance, du plus proche au plus éloigné
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 text-sm font-bold">3</span>
                </div>
                <div>
                  <div className="font-medium">Partagez facilement</div>
                  <div className="text-sm text-muted-foreground">
                    Partagez les annonces trouvées avec vos amis et contacts
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default RechercheGPS;
