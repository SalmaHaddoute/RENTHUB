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
import { 
  Euro, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Download, 
  FileText, 
  Gift, 
  Users, 
  Calendar, 
  BarChart3,
  CreditCard,
  PiggyBank,
  Receipt,
  Target,
  Zap,
  Award,
  Sparkles
} from 'lucide-react';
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

const AdminFinancialManagementEnhanced: React.FC = () => {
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
      const response = await fetch('/api/analytics/commissions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setCommissionData(data);
    } catch (error) {
      console.error('Error fetching commission data:', error);
    }
  };

  const fetchPromoCodes = async () => {
    try {
      const response = await fetch('/api/promocodes', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setPromoCodes(data);
    } catch (error) {
      console.error('Error fetching promo codes:', error);
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/invoices', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setInvoices(data.invoices);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCommissionInvoices = async () => {
    try {
      const response = await fetch('/api/invoices/generate-commissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date().toISOString()
        })
      });
      const data = await response.json();
      alert(`Generated ${data.invoices.length} commission invoices`);
      fetchInvoices();
    } catch (error) {
      console.error('Error generating commission invoices:', error);
    }
  };

  const downloadReport = async (type: string) => {
    try {
      const response = await fetch(`/api/analytics/reports?type=${type}&format=csv`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${type}_${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-4 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-full shadow-xl border border-green-100">
            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center">
              <PiggyBank className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Gestion Financière
              </h1>
              <p className="text-gray-600 font-medium">Commissions, facturation et codes promotionnels</p>
            </div>
          </div>
        </div>

        {/* Commission Overview */}
        {commissionData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">€{commissionData.summary.totalRevenue.toFixed(2)}</div>
                <div className="text-sm text-gray-600">
                  {commissionData.summary.totalReservations} réservations
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">€{commissionData.summary.totalCommission.toFixed(2)}</div>
                <div className="text-sm text-gray-600">
                  10% des revenus
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">€{commissionData.summary.averageRevenue.toFixed(2)}</div>
                <div className="text-sm text-gray-600">
                  par réservation
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{invoices.length}</div>
                <div className="text-sm text-gray-600">
                  factures actives
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="commissions" className="space-y-8">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 lg:w-[700px] mx-auto">
            <TabsTrigger value="commissions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-blue-600 data-[state=active]:text-white">
              <TrendingUp className="w-4 h-4 mr-2" />
              Commissions
            </TabsTrigger>
            <TabsTrigger value="invoices" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-blue-600 data-[state=active]:text-white">
              <Receipt className="w-4 h-4 mr-2" />
              Factures
            </TabsTrigger>
            <TabsTrigger value="promocodes" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-blue-600 data-[state=active]:text-white">
              <Gift className="w-4 h-4 mr-2" />
              Codes Promo
            </TabsTrigger>
          </TabsList>

          <TabsContent value="commissions" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  Tableau de Bord des Commissions
                </CardTitle>
                <CardDescription className="text-green-100">
                  Suivez vos revenus et commissions en temps réel
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="flex justify-center gap-4 mb-8">
                  <Button 
                    variant="outline" 
                    onClick={() => downloadReport('weekly')}
                    className="border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Rapport hebdomadaire
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => downloadReport('monthly')}
                    className="border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Rapport mensuel
                  </Button>
                  <Button 
                    onClick={generateCommissionInvoices}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Générer les factures de commission
                  </Button>
                </div>
                
                {commissionData && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-gray-800">📈 Évolution mensuelle</h3>
                    <div className="space-y-4">
                      {commissionData.monthly.map((month, index) => (
                        <div key={index} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                          <div className="flex items-center gap-6">
                            <div>
                              <div className="text-xl font-bold text-gray-800">{month._id}</div>
                              <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full inline-block">{month.reservations} réservations</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-green-600">€{month.revenue.toFixed(0)}</div>
                              <div className="text-sm text-gray-600">Revenus</div>
                            </div>
                            <div className="text-center">
                              <div className="text-3xl font-bold text-blue-600">€{month.commission.toFixed(0)}</div>
                              <div className="text-sm text-gray-600">Commissions</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Receipt className="w-6 h-6" />
                  </div>
                  Gestion des Factures
                </CardTitle>
                <CardDescription className="text-blue-100">
                  Suivez et gérez toutes les factures de la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-4">
                  {invoices.map((invoice, index) => (
                    <div key={index} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="text-xl font-bold text-gray-800">#{invoice.invoiceNumber}</div>
                          <div className="text-sm text-gray-600">{invoice.user.firstName} {invoice.user.lastName}</div>
                          <div className="text-xs text-gray-500">{invoice.user.email}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">€{invoice.totalAmount.toFixed(0)}</div>
                          <div className="text-sm text-gray-500">du {new Date(invoice.dueDate).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }>
                          {invoice.status === 'paid' ? '✅ Payée' : invoice.status === 'pending' ? '⏳ En attente' : '❌ En retard'}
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

          <TabsContent value="promocodes" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Gift className="w-6 h-6" />
                  </div>
                  Codes Promotionnels
                </CardTitle>
                <CardDescription className="text-purple-100">
                  Créez et gérez des codes promo pour stimuler les réservations
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <Button 
                    size="lg"
                    onClick={() => setShowPromoDialog(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 text-lg"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Créer un Nouveau Code Promo
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {promoCodes.map((promo, index) => (
                    <div key={index} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div>
                          <div className="text-xl font-bold text-gray-800">{promo.code}</div>
                          <div className="text-sm text-gray-600">{promo.description}</div>
                          <div className="text-xs text-gray-500">
                            {promo.discountType === 'percentage' ? `-${promo.discountValue}%` : `-€${promo.discountValue}`} minimum €{promo.minAmount}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-purple-600">{promo.usageCount}/{promo.usageLimit}</div>
                          <div className="text-sm text-gray-500">utilisations</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={promo.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {promo.isActive ? '✅ Actif' : '⏸ Inactif'}
                        </Badge>
                        <Button size="sm" variant="outline">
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

export default AdminFinancialManagementEnhanced;
