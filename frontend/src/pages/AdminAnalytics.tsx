import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid } from "recharts";

const AdminAnalytics = () => {
  // Mock analytics data
  const revenueData = [
    { month: "Jan", revenue: 1250, transactions: 45 },
    { month: "Fév", revenue: 1890, transactions: 62 },
    { month: "Mar", revenue: 1650, transactions: 58 },
    { month: "Avr", revenue: 2100, transactions: 75 },
    { month: "Mai", revenue: 2450, transactions: 88 },
    { month: "Juin", revenue: 2800, transactions: 102 },
  ];

  const userGrowthData = [
    { month: "Jan", users: 120, loueurs: 45, locataires: 75 },
    { month: "Fév", users: 185, loueurs: 68, locataires: 117 },
    { month: "Mar", users: 245, loueurs: 92, locataires: 153 },
    { month: "Avr", users: 310, loueurs: 118, locataires: 192 },
    { month: "Mai", users: 385, loueurs: 145, locataires: 240 },
    { month: "Juin", users: 465, loueurs: 175, locataires: 290 },
  ];

  const categoryData = [
    { name: "Bricolage", value: 245, color: "hsl(45, 93%, 47%)" },
    { name: "Photo & Vidéo", value: 187, color: "hsl(330, 81%, 60%)" },
    { name: "Camping", value: 165, color: "hsl(142, 76%, 36%)" },
    { name: "Sono & Musique", value: 143, color: "hsl(262, 83%, 58%)" },
    { name: "Sport", value: 213, color: "hsl(199, 89%, 48%)" },
    { name: "Autres", value: 98, color: "hsl(217, 91%, 60%)" },
  ];

  const chartConfig = {
    revenue: {
      label: "Revenus",
      color: "hsl(174, 62%, 32%)",
    },
    transactions: {
      label: "Transactions",
      color: "hsl(16, 85%, 60%)",
    },
    users: {
      label: "Utilisateurs",
      color: "hsl(199, 89%, 48%)",
    },
    loueurs: {
      label: "Loueurs",
      color: "hsl(142, 76%, 36%)",
    },
    locataires: {
      label: "Locataires",
      color: "hsl(45, 93%, 47%)",
    },
  };

  const stats = [
    {
      title: "Revenus totaux",
      value: "12,140€",
      change: "+24.5%",
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      title: "Utilisateurs actifs",
      value: "465",
      change: "+18.2%",
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Annonces actives",
      value: "1,051",
      change: "+12.3%",
      icon: Package,
      color: "text-amber-500",
    },
    {
      title: "Taux d'approbation",
      value: "87.5%",
      change: "+2.1%",
      icon: CheckCircle,
      color: "text-emerald-500",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Analyses & Rapports</h1>
          <p className="text-muted-foreground">
            Vue d'ensemble des performances de la plateforme.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1">{stat.value}</div>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {stat.change} vs mois dernier
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Évolution des revenus
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(174, 62%, 32%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(174, 62%, 32%)", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* User Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Croissance des utilisateurs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <LineChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="users" 
                    stroke="hsl(199, 89%, 48%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(199, 89%, 48%)", r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="loueurs" 
                    stroke="hsl(142, 76%, 36%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(142, 76%, 36%)", r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="locataires" 
                    stroke="hsl(45, 93%, 47%)" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(45, 93%, 47%)", r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Additional Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Transactions Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Transactions mensuelles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="transactions" 
                    fill="hsl(16, 85%, 60%)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Categories Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Répartition par catégorie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminAnalytics;

