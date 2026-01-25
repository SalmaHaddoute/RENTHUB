import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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

const AdminFinancialManagement: React.FC = () => {
  const [commissionData, setCommissionData] = useState<CommissionData | null>(null);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPromoDialog, setShowPromoDialog] = useState(false);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);

  useEffect(() => {
    fetchCommissionData();
    fetchPromoCodes();
    fetchInvoices();
  }, []);

  const fetchCommissionData = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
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
      // Récupérer le token depuis l'objet utilisateur stocké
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
      // Récupérer le token depuis l'objet utilisateur stocké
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

  const generateCommissionInvoices = async () => {
    try {
      // Récupérer le token depuis l'objet utilisateur stocké
      const storedUser = localStorage.getItem('renthub_user');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const token = userData?.token;
      
      if (!token) {
        console.error('No token found in stored user data');
        return;
      }

      const response = await fetch('http://localhost:5000/api/invoices/generate-commissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date().toISOString()
        })
      });
      
      if (!response.ok) {
        console.error('Failed to generate commission invoices');
        alert('Erreur lors de la génération des factures de commission');
      } else {
        const data = await response.json();
        alert(`Generated ${data.invoices?.length || 0} commission invoices`);
        fetchInvoices();
      }
    } catch (error) {
      console.error('Error generating commission invoices:', error);
      alert('Erreur lors de la génération des factures de commission');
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
          <h1 className="text-3xl font-bold">Gestion financière</h1>
          <p className="text-muted-foreground">Commissions, facturation et codes promotionnels</p>
        </div>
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

      {/* Commission Overview */}
      {commissionData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              <CardTitle className="text-sm font-medium">Codes actifs</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{promoCodes.filter(p => p.isActive).length}</div>
              <p className="text-xs text-muted-foreground">
                {promoCodes.length} total
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="commissions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="commissions">Commissions</TabsTrigger>
          <TabsTrigger value="invoices">Factures</TabsTrigger>
          <TabsTrigger value="promocodes">Codes promotionnels</TabsTrigger>
        </TabsList>

        <TabsContent value="commissions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Évolution des commissions</CardTitle>
                  <CardDescription>Revenus et commissions mensuels</CardDescription>
                </div>
                <Button onClick={generateCommissionInvoices}>
                  <FileText className="w-4 h-4 mr-2" />
                  Générer factures
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {commissionData?.monthly.map((month, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="font-semibold">{month._id}</div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-lg font-bold">{month.reservations}</div>
                        <div className="text-xs text-muted-foreground">Réservations</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">{month.revenue.toFixed(0)}€</div>
                        <div className="text-xs text-muted-foreground">Revenus</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{month.commission.toFixed(0)}€</div>
                        <div className="text-xs text-muted-foreground">Commissions</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Factures</h3>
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
                    Créer une nouvelle facture pour un utilisateur
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="user">Utilisateur</Label>
                    <Input id="user" placeholder="Email ou ID utilisateur" />
                  </div>
                  <div>
                    <Label htmlFor="amount">Montant</Label>
                    <Input id="amount" type="number" placeholder="0.00" />
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select>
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
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea id="notes" placeholder="Notes supplémentaires..." />
                  </div>
                  <Button className="w-full">Créer la facture</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4">Numéro</th>
                      <th className="text-left p-4">Client</th>
                      <th className="text-left p-4">Type</th>
                      <th className="text-left p-4">Montant</th>
                      <th className="text-left p-4">Statut</th>
                      <th className="text-left p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice._id} className="border-b">
                        <td className="p-4 font-mono text-sm">{invoice.invoiceNumber}</td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{invoice.user.firstName} {invoice.user.lastName}</div>
                            <div className="text-sm text-muted-foreground">{invoice.user.email}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline">{invoice.type}</Badge>
                        </td>
                        <td className="p-4 font-semibold">{invoice.totalAmount.toFixed(2)}€</td>
                        <td className="p-4">
                          <Badge 
                            variant={invoice.status === 'paid' ? 'default' : 
                                   invoice.status === 'overdue' ? 'destructive' : 'secondary'}
                          >
                            {invoice.status === 'paid' ? 'Payée' : 
                             invoice.status === 'overdue' ? 'En retard' : 
                             invoice.status === 'draft' ? 'Brouillon' : invoice.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {new Date(invoice.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="promocodes" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Codes promotionnels</h3>
            <Dialog open={showPromoDialog} onOpenChange={setShowPromoDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau code
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un code promotionnel</DialogTitle>
                  <DialogDescription>
                    Créer un nouveau code promotionnel
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="code">Code</Label>
                    <Input id="code" placeholder="PROMO2024" />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" placeholder="Description du code" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="discountType">Type de réduction</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Pourcentage</SelectItem>
                          <SelectItem value="fixed">Montant fixe</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="discountValue">Valeur</Label>
                      <Input id="discountValue" type="number" placeholder="10" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="minAmount">Montant minimum</Label>
                      <Input id="minAmount" type="number" placeholder="0" />
                    </div>
                    <div>
                      <Label htmlFor="usageLimit">Limite d'utilisation</Label>
                      <Input id="usageLimit" type="number" placeholder="Illimité" />
                    </div>
                  </div>
                  <Button className="w-full">Créer le code</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {promoCodes.map((promo) => (
              <Card key={promo._id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-semibold text-lg">{promo.code}</div>
                        <div className="text-sm text-muted-foreground">{promo.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold">
                          {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `${promo.discountValue}€`}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {promo.usageCount}/{promo.usageLimit || '∞'} utilisations
                        </div>
                      </div>
                      <Badge variant={promo.isActive ? 'default' : 'secondary'}>
                        {promo.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminFinancialManagement;
