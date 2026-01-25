import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Euro, DollarSign, TrendingUp, Plus, Trash2, Download, FileText, Gift, Users, Calendar, BarChart3 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface CommissionData {
  summary: {
    totalRevenue: number;
    totalReservations: number;
    averageRevenue: number;
    totalCommission: number;
  };
  monthly: Array<{
    _id: string;
    revenue: number;
    commission: number;
    reservations: number;
  }>;
}

interface PromoCode {
  _id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minAmount: number;
  usageLimit: number;
  usageCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  type: string;
  amount: number;
  totalAmount: number;
  status: string;
  dueDate: string;
  createdAt: string;
}

const AdminFinancialManagementSimple: React.FC = () => {
  const [commissionData, setCommissionData] = useState<CommissionData | null>(null);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [showPromoDialog, setShowPromoDialog] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    userEmail: '',
    amount: '',
    type: 'commission'
  });
  const [newPromoCode, setNewPromoCode] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minAmount: '',
    usageLimit: '',
    validFrom: '',
    validUntil: ''
  });

  useEffect(() => {
    fetchCommissionData();
    fetchPromoCodes();
    fetchInvoices();
  }, []);

  const fetchCommissionData = async () => {
    try {
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;

      if (!token) {
        console.error('No token found in stored user data');
        setCommissionData(null);
        return;
      }

      const response = await fetch('http://localhost:5000/api/analytics/commissions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch commission data');
        setCommissionData(null);
      } else {
        const data = await response.json();
        setCommissionData(data);
      }
    } catch (error) {
      console.error('Error fetching commission data:', error);
      setCommissionData(null);
    }
  };

  const fetchPromoCodes = async () => {
    try {
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;

      if (!token) {
        console.error('No token found in stored user data');
        setPromoCodes([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/promocodes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch promo codes');
        setPromoCodes([]);
      } else {
        const data = await response.json();
        setPromoCodes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching promo codes:', error);
      setPromoCodes([]);
    }
  };

  const fetchInvoices = async () => {
    try {
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;

      if (!token) {
        console.error('No token found in stored user data');
        setInvoices([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/invoices', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Failed to fetch invoices');
        setInvoices([]);
      } else {
        const data = await response.json();
        setInvoices(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (type: string) => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        return;
      }

      const response = await fetch(`http://localhost:5000/api/analytics/reports?type=${type}&format=csv`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        console.error('Failed to download report');
        alert('Erreur lors du téléchargement du rapport');
      } else {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report_${type}_${Date.now()}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Erreur lors du téléchargement du rapport');
    }
  };

  const createInvoice = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        alert('Erreur d\'authentification');
        return;
      }

      const response = await fetch('http://localhost:5000/api/invoices', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userEmail: newInvoice.userEmail,
          amount: parseFloat(newInvoice.amount),
          type: newInvoice.type,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })
      });
      
      if (!response.ok) {
        console.error('Failed to create invoice');
        alert('Erreur lors de la création de la facture');
      } else {
        const data = await response.json();
        alert('Facture créée avec succès!');
        setShowInvoiceDialog(false);
        setNewInvoice({ userEmail: '', amount: '', type: 'commission' });
        fetchInvoices();
      }
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Erreur lors de la création de la facture');
    }
  };

  const createPromoCode = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        alert('Erreur d\'authentification');
        return;
      }

      const response = await fetch('http://localhost:5000/api/promocodes', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code: newPromoCode.code,
          description: newPromoCode.description,
          discountType: newPromoCode.discountType,
          discountValue: parseFloat(newPromoCode.discountValue),
          minAmount: parseFloat(newPromoCode.minAmount),
          usageLimit: parseInt(newPromoCode.usageLimit),
          validFrom: new Date(newPromoCode.validFrom).toISOString(),
          validUntil: new Date(newPromoCode.validUntil).toISOString(),
          isActive: true
        })
      });
      
      if (!response.ok) {
        console.error('Failed to create promo code');
        alert('Erreur lors de la création du code promo');
      } else {
        const data = await response.json();
        alert('Code promo créé avec succès!');
        setShowPromoDialog(false);
        setNewPromoCode({
          code: '',
          description: '',
          discountType: 'percentage',
          discountValue: '',
          minAmount: '',
          usageLimit: '',
          validFrom: '',
          validUntil: ''
        });
        fetchPromoCodes();
      }
    } catch (error) {
      console.error('Error creating promo code:', error);
      alert('Erreur lors de la création du code promo');
    }
  };

  const deletePromoCode = async (promoId: string) => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        alert('Erreur d\'authentification');
        return;
      }

      const response = await fetch(`http://localhost:5000/api/promocodes/${promoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error('Failed to delete promo code');
        alert('Erreur lors de la suppression du code promo');
      } else {
        alert('Code promo supprimé avec succès!');
        fetchPromoCodes();
      }
    } catch (error) {
      console.error('Error deleting promo code:', error);
      alert('Erreur lors de la suppression du code promo');
    }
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
          <h1 className="text-3xl font-bold mb-2">Gestion financière</h1>
          <p className="text-muted-foreground">Commissions, facturation et codes promotionnels</p>
        </div>

        {/* Commission Overview */}
        {commissionData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{commissionData.summary.totalRevenue.toFixed(2)}€</div>
                <p className="text-xs text-muted-foreground">
                  {commissionData.summary.totalReservations} réservations
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Commissions dues</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{commissionData.summary.totalCommission.toFixed(2)}€</div>
                <p className="text-xs text-muted-foreground">
                  10% des revenus
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenu moyen</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{commissionData.summary.averageRevenue.toFixed(2)}€</div>
                <p className="text-xs text-muted-foreground">
                  par réservation
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Factures actives</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{invoices.length}</div>
                <p className="text-xs text-muted-foreground">
                  ce mois
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="commissions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="commissions">Commissions</TabsTrigger>
            <TabsTrigger value="invoices">Factures</TabsTrigger>
            <TabsTrigger value="promocodes">Codes Promo</TabsTrigger>
          </TabsList>

          <TabsContent value="commissions" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Tableau de bord des commissions</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => downloadReport('weekly')}>
                  <Download className="w-4 h-4 mr-2" />
                  Rapport hebdomadaire
                </Button>
                <Button variant="outline" onClick={() => downloadReport('monthly')}>
                  <Download className="w-4 h-4 mr-2" />
                  Rapport mensuel
                </Button>
              </div>
            </div>
            
            {commissionData && (
              <Card>
                <CardHeader>
                  <CardTitle>Évolution mensuelle</CardTitle>
                  <CardDescription>
                    Suivez vos revenus et commissions mensuels
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {commissionData.monthly.map((month, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div>
                            <div className="font-semibold">{month._id}</div>
                            <div className="text-sm text-muted-foreground">{month.reservations} réservations</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-2xl font-bold">{month.revenue.toFixed(0)}€</div>
                            <div className="text-xs text-muted-foreground">Revenus</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">{month.commission.toFixed(0)}€</div>
                            <div className="text-xs text-muted-foreground">Commissions</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Gestion des factures</h2>
              <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle facture
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer une facture</DialogTitle>
                    <DialogDescription>
                      Créez une nouvelle facture pour un utilisateur
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="userEmail">Email de l'utilisateur</Label>
                      <Input
                        id="userEmail"
                        type="email"
                        placeholder="email@exemple.com"
                        value={newInvoice.userEmail}
                        onChange={(e) => setNewInvoice({...newInvoice, userEmail: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="amount">Montant (€)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0.00"
                        value={newInvoice.amount}
                        onChange={(e) => setNewInvoice({...newInvoice, amount: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="type">Type de facture</Label>
                      <Select value={newInvoice.type} onValueChange={(value) => setNewInvoice({...newInvoice, type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="commission">Commission</SelectItem>
                          <SelectItem value="subscription">Abonnement</SelectItem>
                          <SelectItem value="penalty">Pénalité</SelectItem>
                          <SelectItem value="refund">Remboursement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowInvoiceDialog(false)}>
                        Annuler
                      </Button>
                      <Button onClick={createInvoice}>
                        Créer la facture
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Liste des factures</CardTitle>
                <CardDescription>
                  Suivez et gérez toutes les factures de la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {invoices.map((invoice, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="font-semibold">#{invoice.invoiceNumber}</div>
                          <div className="text-sm text-muted-foreground">{invoice.user.firstName} {invoice.user.lastName}</div>
                          <div className="text-xs text-muted-foreground">{invoice.user.email}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{invoice.totalAmount.toFixed(0)}€</div>
                          <div className="text-sm text-muted-foreground">du {new Date(invoice.dueDate).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {invoice.status === 'paid' ? 'Payée' : invoice.status === 'pending' ? 'En attente' : 'En retard'}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-1" />
                          PDF
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="promocodes" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Codes promotionnels</h2>
              <Dialog open={showPromoDialog} onOpenChange={setShowPromoDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nouveau code promo
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer un code promotionnel</DialogTitle>
                    <DialogDescription>
                      Créez un nouveau code promo pour stimuler les réservations
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="code">Code</Label>
                      <Input
                        id="code"
                        placeholder="PROMO2024"
                        value={newPromoCode.code}
                        onChange={(e) => setNewPromoCode({...newPromoCode, code: e.target.value.toUpperCase()})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        placeholder="Description du code promo"
                        value={newPromoCode.description}
                        onChange={(e) => setNewPromoCode({...newPromoCode, description: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="discountType">Type de réduction</Label>
                        <Select value={newPromoCode.discountType} onValueChange={(value) => setNewPromoCode({...newPromoCode, discountType: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percentage">Pourcentage (%)</SelectItem>
                            <SelectItem value="fixed">Montant fixe (€)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="discountValue">Valeur</Label>
                        <Input
                          id="discountValue"
                          type="number"
                          placeholder={newPromoCode.discountType === 'percentage' ? '10' : '50'}
                          value={newPromoCode.discountValue}
                          onChange={(e) => setNewPromoCode({...newPromoCode, discountValue: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="minAmount">Montant minimum (€)</Label>
                        <Input
                          id="minAmount"
                          type="number"
                          placeholder="100"
                          value={newPromoCode.minAmount}
                          onChange={(e) => setNewPromoCode({...newPromoCode, minAmount: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="usageLimit">Limite d'utilisation</Label>
                        <Input
                          id="usageLimit"
                          type="number"
                          placeholder="100"
                          value={newPromoCode.usageLimit}
                          onChange={(e) => setNewPromoCode({...newPromoCode, usageLimit: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="validFrom">Date de début</Label>
                        <Input
                          id="validFrom"
                          type="date"
                          value={newPromoCode.validFrom}
                          onChange={(e) => setNewPromoCode({...newPromoCode, validFrom: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="validUntil">Date de fin</Label>
                        <Input
                          id="validUntil"
                          type="date"
                          value={newPromoCode.validUntil}
                          onChange={(e) => setNewPromoCode({...newPromoCode, validUntil: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowPromoDialog(false)}>
                        Annuler
                      </Button>
                      <Button onClick={createPromoCode}>
                        Créer le code promo
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Liste des codes promotionnels</CardTitle>
                <CardDescription>
                  Créez et gérez des codes promo pour stimuler les réservations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {promoCodes.map((promo, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="font-semibold">{promo.code}</div>
                          <div className="text-sm text-muted-foreground">{promo.description}</div>
                          <div className="text-xs text-muted-foreground">
                            {promo.discountType === 'percentage' ? `-${promo.discountValue}%` : `-€${promo.discountValue}`} minimum €{promo.minAmount}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">{promo.usageCount}/{promo.usageLimit}</div>
                          <div className="text-sm text-muted-foreground">utilisations</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={promo.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {promo.isActive ? 'Actif' : 'Inactif'}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => deletePromoCode(promo._id)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Supprimer
                        </Button>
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

export default AdminFinancialManagementSimple;
