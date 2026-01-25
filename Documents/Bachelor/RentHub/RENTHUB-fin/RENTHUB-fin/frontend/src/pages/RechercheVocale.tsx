import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mic, MicOff, Search, MapPin, Clock, CheckCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface VoiceCommand {
  command: string;
  timestamp: string;
  result?: string;
}

interface SearchResult {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  owner: {
    firstName: string;
    lastName: string;
    rating: number;
  };
}

const RechercheVocale: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Mock search results
    const mockResults: SearchResult[] = [
      {
        _id: '1',
        title: 'Appartement Paris Centre',
        description: 'Bel appartement en plein centre de Paris',
        price: 120,
        location: 'Paris, France',
        images: [],
        owner: {
          firstName: 'Jean',
          lastName: 'Dupont',
          rating: 4.5
        }
      },
      {
        _id: '2',
        title: 'Studio Lyon',
        description: 'Studio lumineux près de la gare',
        price: 85,
        location: 'Lyon, France',
        images: [],
        owner: {
          firstName: 'Marie',
          lastName: 'Martin',
          rating: 4.8
        }
      }
    ];
    setSearchResults(mockResults);
  }, []);

  const startListening = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert('La reconnaissance vocale n\'est pas supportée par votre navigateur');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      try {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setSearchQuery(transcript);
          setVoiceCommands(prev => [...prev, {
            command: transcript,
            timestamp: new Date().toISOString(),
            result: 'Commande traitée'
          }]);
        }
      } catch (error) {
        console.error('Error processing speech result:', error);
      }
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      const errorMessage = event.error || 'erreur inconnue';
      alert(`Erreur: ${errorMessage}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      alert('Impossible de démarrer la reconnaissance vocale');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    setIsListening(false);
  };

  const handleSearch = () => {
    setLoading(true);
    // Simulate search
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recherche Vocale</h1>
          <p className="text-muted-foreground">Trouvez votre logement idéal en utilisant simplement votre voix</p>
        </div>

        {/* Search Interface */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="w-5 h-5" />
              Recherche par voix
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
                      <MicOff className="w-4 h-4 mr-2" />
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
                
                <Button onClick={handleSearch} disabled={loading}>
                  <Search className="w-4 h-4 mr-2" />
                  {loading ? 'Recherche...' : 'Rechercher'}
                </Button>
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
            </div>
          </CardContent>
        </Card>

        {/* Recent Commands */}
        {voiceCommands.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Commandes récentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {voiceCommands.slice(-5).map((cmd, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mic className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="font-medium">"{cmd.command}"</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(cmd.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      {cmd.result}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Results */}
        <Card>
          <CardHeader>
            <CardTitle>Résultats de recherche</CardTitle>
            <CardDescription>
              {searchResults.length} annonces trouvées
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {searchResults.map((result) => (
                <div key={result._id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-semibold">{result.title}</div>
                      <div className="text-sm text-muted-foreground">{result.description}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{result.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">{result.price}€</div>
                    <div className="text-sm text-muted-foreground">par nuit</div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-sm">{result.owner.rating}</span>
                      <span className="text-yellow-500">★</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default RechercheVocale;
