import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";
import { useToast } from "@/hooks/use-toast";
import { 
  Search as SearchIcon, 
  MapPin, 
  Star, 
  Mic,
  Navigation,
  Heart,
  CheckCircle
} from "lucide-react";

const SearchWithFeatures = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [listings, setListings] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceCommands, setVoiceCommands] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeSearchType, setActiveSearchType] = useState<"text" | "voice" | "gps">("text");

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await apiClient.getListings();
        setListings(response || []);
      } catch (error) {
        console.error('Error fetching listings:', error);
      }
    };
    fetchListings();
  }, []);

  // Voice search functions
  const startListening = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast({
        title: "Erreur",
        description: "La reconnaissance vocale n'est pas supportée par votre navigateur",
        variant: "destructive",
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      try {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setSearchQuery(transcript);
          setVoiceCommands(prev => [...prev, transcript]);
          toast({
            title: "Commande vocale",
            description: `"${transcript}"`,
          });
        }
      } catch (error) {
        console.error('Error processing speech result:', error);
      }
      setIsListening(false);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      const errorMessage = event.error || 'erreur inconnue';
      toast({
        title: "Erreur",
        description: `Erreur: ${errorMessage}`,
        variant: "destructive",
      });
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de démarrer la reconnaissance vocale",
        variant: "destructive",
      });
      setIsListening(false);
    }
  };

  const stopListening = () => {
    setIsListening(false);
  };

  // GPS search function
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          toast({
            title: "Localisation",
            description: "Position détectée avec succès",
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast({
            title: "Erreur",
            description: "Impossible d'obtenir votre localisation",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Erreur",
        description: "La géolocalisation n'est pas supportée par votre navigateur",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recherche d'annonces</h1>
          <p className="text-muted-foreground">Trouvez votre logement idéal avec nos différentes options de recherche</p>
        </div>

        {/* Search Type Tabs */}
        <Tabs value={activeSearchType} onValueChange={(value) => setActiveSearchType(value as "text" | "voice" | "gps")} className="mb-8">
          <TabsList className="grid w-full grid-cols-3 lg:w-[500px]">
            <TabsTrigger value="text" className="flex items-center gap-2">
              <SearchIcon className="w-4 h-4" />
              Recherche texte
            </TabsTrigger>
            <TabsTrigger value="voice" className="flex items-center gap-2">
              <Mic className="w-4 h-4" />
              Recherche vocale
            </TabsTrigger>
            <TabsTrigger value="gps" className="flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              Recherche GPS
            </TabsTrigger>
          </TabsList>

          {/* Text Search */}
          <TabsContent value="text" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recherche par texte</CardTitle>
                <CardDescription>
                  Recherchez des annonces par mots-clés et localisation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative group">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      placeholder="Que recherchez-vous ?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-12 text-base bg-muted/30 border-2 focus-visible:ring-primary"
                    />
                  </div>
                  <div className="relative w-full md:w-64 group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      placeholder="Localisation"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="pl-12 h-12 text-base bg-muted/30 border-2 focus-visible:ring-primary"
                    />
                  </div>
                  <Button size="lg" className="h-12 px-8 shadow-md hover:shadow-xl transition-all">
                    Rechercher
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Voice Search */}
          <TabsContent value="voice" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Recherche vocale
                </CardTitle>
                <CardDescription>
                  Cliquez sur le micro et parlez pour rechercher
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <Button
                      onClick={isListening ? stopListening : startListening}
                      disabled={isListening}
                      className={isListening ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                      {isListening ? (
                        <>
                          <Mic className="w-4 h-4 mr-2" />
                          Arrêter
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 mr-2" />
                          Commencer
                        </>
                      )}
                    </Button>
                    
                    <div className="flex-1">
                      <Input
                        placeholder="Dites ce que vous recherchez..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="text-lg"
                      />
                    </div>
                  </div>

                  {/* Voice Commands Examples */}
                  <div className="p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-3">Exemples de commandes:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>"Appartement à Paris"</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>"Studio moins de 100€"</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>"Maison avec jardin"</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>"Logement près de la gare"</span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Commands */}
                  {voiceCommands.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">Commandes récentes:</h3>
                      {voiceCommands.slice(-3).map((cmd, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Mic className="w-4 h-4 text-blue-600" />
                            <span className="text-sm">"{cmd}"</span>
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            Traité
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GPS Search */}
          <TabsContent value="gps" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="w-5 h-5" />
                  Recherche GPS
                </CardTitle>
                <CardDescription>
                  Découvrez les annonces autour de votre position actuelle
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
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
                  <Button
                    onClick={getUserLocation}
                    className="flex items-center gap-2"
                  >
                    <Navigation className="w-4 h-4" />
                    Obtenir ma position
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Search Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.slice(0, 6).map((listing) => (
            <Link
              key={listing._id}
              to={`/annonce/${listing._id}`}
              className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              <div className="aspect-[4/3] relative">
                <img
                  src={listing.images?.[0] || "https://via.placeholder.com/400x300?text=Annonce"}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-card/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium">
                  {listing.category}
                </div>
                <div className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all bg-card/80 backdrop-blur-sm text-foreground hover:bg-card">
                  <Heart className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                  {listing.title}
                </h3>

                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                  <MapPin className="w-4 h-4" />
                  {listing.location}
                </div>

                <div className="flex items-center gap-1 mb-4">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-sm">
                    {listing.rating ?? 0}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    ({listing.reviews?.length || 0} avis)
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-green-600">
                    €{listing.price}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    / nuit
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SearchWithFeatures;
