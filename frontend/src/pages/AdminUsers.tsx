import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Users,
  Search,
  Shield,
  User,
  Package,
  Calendar,
  Mail,
  Phone,
  MoreVertical,
  Ban,
  CheckCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/api";

type AdminUser = {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "loueur" | "locataire";
  createdAt: string;
  avatar?: string;
};

const getRoleConfig = (role: string) => {
  switch (role) {
    case "admin":
      return {
        label: "Admin",
        color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
        icon: Shield,
      };
    case "loueur":
      return {
        label: "Loueur",
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
        icon: Package,
      };
    case "locataire":
      return {
        label: "Locataire",
        color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
        icon: User,
      };
    default:
      return {
        label: role,
        color: "bg-muted text-muted-foreground",
        icon: User,
      };
  }
};

const AdminUsers = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersData = await apiClient.getUsers();
        setUsers(usersData);
      } catch (error) {
        console.error("Error fetching users:", error);
        toast({ title: "Erreur", description: "Impossible de charger les utilisateurs" });
      }
    };
    fetchUsers();
  }, [toast, user?.token]);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !searchQuery ||
      u.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus = statusFilter === "all"; // placeholder, status not in API

    return matchesSearch && matchesRole && matchesStatus;
  });

  const stats = [
    {
      title: "Total utilisateurs",
      value: users.length.toString(),
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Loueurs",
      value: users.filter((u) => u.role === "loueur").length.toString(),
      icon: Package,
      color: "text-green-500",
    },
    {
      title: "Locataires",
      value: users.filter((u) => u.role === "locataire").length.toString(),
      icon: User,
      color: "text-amber-500",
    },
    {
      title: "Utilisateurs actifs",
      value: users.length.toString(),
      icon: CheckCircle,
      color: "text-emerald-500",
    },
  ];

  const handleSuspend = async (userId: string) => {
    try {
      await apiClient.updateUser(userId, { role: 'locataire' });
      const usersData = await apiClient.getUsers();
      setUsers(usersData);
      toast({ title: "Utilisateur suspendu" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de suspendre l'utilisateur" });
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      await apiClient.updateUser(userId, { role: 'loueur' });
      const usersData = await apiClient.getUsers();
      setUsers(usersData);
      toast({ title: "Utilisateur activé" });
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'activer l'utilisateur" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground">
            Gérez tous les utilisateurs de la plateforme.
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
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un utilisateur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={roleFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleFilter("all")}
                >
                  Tous
                </Button>
                <Button
                  variant={roleFilter === "loueur" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleFilter("loueur")}
                >
                  Loueurs
                </Button>
                <Button
                  variant={roleFilter === "locataire" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleFilter("locataire")}
                >
                  Locataires
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("all")}
                >
                  Tous
                </Button>
                <Button
                  variant={statusFilter === "active" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("active")}
                >
                  Actifs
                </Button>
                <Button
                  variant={statusFilter === "suspended" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("suspended")}
                >
                  Suspendus
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des utilisateurs ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredUsers.map((u) => {
                  const roleConfig = getRoleConfig(u.role);
                  const RoleIcon = roleConfig.icon;

                  return (
                    <div
                      key={u._id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-border rounded-xl hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {u.firstName[0]}{u.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-lg">
                              {u.firstName} {u.lastName}
                            </p>
                            <Badge className={roleConfig.color}>
                              <RoleIcon className="w-3 h-3 mr-1" />
                              {roleConfig.label}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              {u.email}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              Inscrit le {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                0 réservation
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleSuspend(u._id)}>
                            <Ban className="w-4 h-4 mr-2" />
                            Rétrograder en Locataire
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleActivate(u._id)}>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Promouvoir en Loueur
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminUsers;
