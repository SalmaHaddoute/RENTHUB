import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Star, 
  Gift, 
  Target, 
  Zap, 
  Award, 
  Sparkles,
  Crown,
  Diamond,
  Flame,
  Heart,
  Shield,
  Clock,
  CheckCircle
} from 'lucide-react';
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

interface Reward {
  _id: string;
  title: string;
  description: string;
  pointsRequired: number;
  value: string;
  category: string;
  icon: string;
  available: boolean;
}

const ProgrammeFidelite: React.FC = () => {
  const [loyaltyProgram, setLoyaltyProgram] = useState<LoyaltyProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  useEffect(() => {
    fetchLoyaltyProgram();
  }, []);

  const fetchLoyaltyProgram = async () => {
    try {
      // Mock data for demonstration
      const mockLoyaltyProgram: LoyaltyProgram = {
        _id: '1',
        points: 450,
        tier: 'gold',
        totalReservations: 12,
        totalSpent: 15420,
        rewards: [
          {
            type: 'discount',
            value: 50,
            description: 'Réduction de 10% sur votre prochaine réservation',
            earnedFrom: 'Réservation #123',
            isUsed: false
          },
          {
            type: 'free_night',
            value: 100,
            description: 'Nuit gratuite dans un logement 3 étoiles',
            earnedFrom: 'Programme fidélité',
            isUsed: false
          },
          {
            type: 'upgrade',
            value: 75,
            description: 'Mise à niveau gratuit de votre réservation',
            earnedFrom: 'Réservation #456',
            isUsed: false
          }
        ],
        nextTierPoints: 500
      };
      setLoyaltyProgram(mockLoyaltyProgram);
    } catch (error) {
      console.error('Error fetching loyalty program:', error);
    } finally {
      setLoading(false);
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

  const getTierBenefits = (tier: string) => {
    switch (tier) {
      case 'bronze':
        return [
          'Accès aux offres exclusives',
          'Points bonus: +10%',
          'Support client standard'
        ];
      case 'silver':
        return [
          'Accès aux offres exclusives',
          'Points bonus: +15%',
          'Support client prioritaire',
          'Réductions mensuelles'
        ];
      case 'gold':
        return [
          'Accès aux offres exclusives',
          'Points bonus: +25%',
          'Support client prioritaire',
          'Réductions mensuelles',
          'Accès aux événements VIP'
        ];
      case 'platinum':
        return [
          'Accès aux offres exclusives',
          'Points bonus: +50%',
          'Support client dédié',
          'Réductions mensuelles',
          'Accès aux événements VIP',
          'Service conciergerie'
        ];
      default:
        return [];
    }
  };

  const redeemPoints = async (points: number) => {
    try {
      // Mock API call
      console.log(`Redeeming ${points} points`);
      setShowRedeemDialog(false);
      alert(`Points échangés avec succès!`);
      fetchLoyaltyProgram();
    } catch (error) {
      console.error('Error redeeming points:', error);
      alert('Erreur lors de l\'échange des points');
    }
  };

  const availableRewards: Reward[] = [
    {
      _id: '1',
      title: 'Réduction 10%',
      description: '10% de réduction sur votre prochaine réservation',
      pointsRequired: 50,
      value: '10%',
      category: 'discount',
      icon: '🎯',
      available: true
    },
    {
      _id: '2',
      title: 'Nuit gratuite',
      description: 'Une nuit gratuite dans un logement partenaire',
      pointsRequired: 100,
      value: '1 nuit',
      category: 'free',
      icon: '🏠',
      available: true
    },
    {
      _id: '3',
      title: 'Mise à niveau',
      description: 'Mise à niveau gratuit de votre réservation',
      pointsRequired: 75,
      value: 'Upgrade',
      category: 'upgrade',
      icon: '⬆️',
      available: true
    },
    {
      _id: '4',
      title: 'Service premium',
      description: 'Accès au service premium pendant 1 mois',
      pointsRequired: 150,
      value: '1 mois',
      category: 'service',
      icon: '👑',
      available: true
    }
  ];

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

  if (!loyaltyProgram) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Impossible de charger le programme de fidélité</p>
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
          <h1 className="text-3xl font-bold mb-2">Programme Fidélité</h1>
          <p className="text-muted-foreground">Gagnez des points et débloquez des récompenses exclusives</p>
        </div>

        {/* Tier Overview */}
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
              <CardTitle className="text-sm font-medium">Niveau actuel</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2 mb-3">
                {getTierIcon(loyaltyProgram.tier)}
                <Badge className={getTierColor(loyaltyProgram.tier)}>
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

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="rewards">Récompenses</TabsTrigger>
            <TabsTrigger value="benefits">Avantages</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="text-center p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
              <div className="flex items-center justify-center gap-3 mb-4">
                {getTierIcon(loyaltyProgram.tier)}
                <div>
                  <h3 className="text-xl font-bold">Niveau {loyaltyProgram.tier.toUpperCase()}</h3>
                  <p className="text-gray-600">{loyaltyProgram.points} points fidélité</p>
                </div>
              </div>
              <Progress value={getTierProgress(loyaltyProgram)} className="h-3 mb-2" />
              <p className="text-sm text-gray-600">
                {loyaltyProgram.nextTierPoints - loyaltyProgram.points} points pour le niveau suivant
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flame className="w-5 h-5" />
                    Statistiques
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total dépensé</span>
                      <span className="font-bold">€{loyaltyProgram.totalSpent.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Moyenne par réservation</span>
                      <span className="font-bold">€{(loyaltyProgram.totalSpent / loyaltyProgram.totalReservations).toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Points par réservation</span>
                      <span className="font-bold">{Math.round(loyaltyProgram.points / loyaltyProgram.totalReservations)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5" />
                    Progression
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Points gagnés ce mois</span>
                      <span className="font-bold text-green-600">+45</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Récompenses utilisées</span>
                      <span className="font-bold">3</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Taux de conversion</span>
                      <span className="font-bold">85%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {availableRewards.map((reward) => (
                <Card key={reward._id} className="hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{reward.icon}</div>
                        <div>
                          <h3 className="font-bold">{reward.title}</h3>
                          <p className="text-sm text-gray-600">{reward.description}</p>
                        </div>
                      </div>
                      <Badge className={reward.available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {reward.available ? 'Disponible' : 'Indisponible'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Points requis</span>
                        <span className="font-bold">{reward.pointsRequired}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Valeur</span>
                        <span className="font-bold">{reward.value}</span>
                      </div>
                      <Button 
                        className="w-full" 
                        onClick={() => {
                          if (reward.available) {
                            setSelectedReward(reward);
                            setShowRedeemDialog(true);
                          }
                        }}
                        disabled={!reward.available || loyaltyProgram.points < reward.pointsRequired}
                      >
                        {reward.available ? 'Échanger' : 'Indisponible'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="benefits" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Avantages du niveau {loyaltyProgram.tier.toUpperCase()}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getTierBenefits(loyaltyProgram.tier).map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Redeem Dialog */}
        {showRedeemDialog && selectedReward && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-bold mb-4">Confirmer l'échange</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium">{selectedReward.title}</h4>
                  <p className="text-sm text-gray-600">{selectedReward.description}</p>
                </div>
                <div className="flex justify-between items-center">
                  <span>Points requis:</span>
                  <span className="font-bold">{selectedReward.pointsRequired}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Vos points:</span>
                  <span className="font-bold">{loyaltyProgram.points}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Points restants:</span>
                  <span className="font-bold text-green-600">
                    {loyaltyProgram.points - selectedReward.pointsRequired}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowRedeemDialog(false)}>
                  Annuler
                </Button>
                <Button 
                  onClick={() => redeemPoints(selectedReward.pointsRequired)}
                  disabled={loyaltyProgram.points < selectedReward.pointsRequired}
                >
                  Confirmer
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProgrammeFidelite;
