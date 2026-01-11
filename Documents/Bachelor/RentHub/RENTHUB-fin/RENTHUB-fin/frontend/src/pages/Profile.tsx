import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Edit,
  Save,
  X,
  Trash2,
  Phone,
  Mail,
  User,
  AlertTriangle,
  MapPin,
  Calendar,
  Shield,
  Star,
  Settings,
  LogOut,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";

const Profile = () => {
  const { toast } = useToast();
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const handleSave = async () => {
    try {
      // Envoyer les données à l'API
      const updatedUser = await apiClient.updateUser(user?.id || '', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phone,
      });

      // Mettre à jour le contexte utilisateur
      if (user) {
        const newUser = {
          ...user,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          phone: updatedUser.phoneNumber,
        };
        setUser(newUser);
        // Mettre à jour localStorage
        localStorage.setItem("renthub_user", JSON.stringify(newUser));
      }

      setIsEditing(false);
      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont été enregistrées avec succès.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour votre profil. Veuillez réessayer.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    // TODO: Delete account via API
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsDeleting(false);
    logout();
    toast({
      title: "Compte supprimé",
      description: "Votre compte a été supprimé avec succès.",
    });
    navigate("/");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative gradient-primary overflow-hidden">
        <div className="container mx-auto px-4 py-16 lg:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/10 backdrop-blur-sm rounded-full text-card text-sm font-medium mb-8 border-2 border-card/30 hover:bg-card/20 hover:border-card/50 transition-all">
              <Shield className="w-4 h-4" />
              Compte vérifié
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-card mb-6">
              Mon Profil
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-card/90 mb-8 max-w-2xl mx-auto">
              Gérez vos informations personnelles et paramètres de compte
            </p>

            {/* User Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-card/10 backdrop-blur-sm rounded-xl p-6 border border-card/30">
                <div className="text-3xl font-bold text-card mb-2">
                  {user.role === 'loueur' ? '12' : user.role === 'locataire' ? '8' : '∞'}
                </div>
                <div className="text-card/80 text-sm">
                  {user.role === 'loueur' ? 'Annonces publiées' : user.role === 'locataire' ? 'Locations effectuées' : 'Actions admin'}
                </div>
              </div>
              <div className="bg-card/10 backdrop-blur-sm rounded-xl p-6 border border-card/30">
                <div className="text-3xl font-bold text-card mb-2">
                  4.8
                </div>
                <div className="text-card/80 text-sm">Note moyenne</div>
              </div>
              <div className="bg-card/10 backdrop-blur-sm rounded-xl p-6 border border-card/30">
                <div className="text-3xl font-bold text-card mb-2">
                  2024
                </div>
                <div className="text-card/80 text-sm">Membre depuis</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Profile Card */}
          <Card className="card-elevated border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              {/* Profile Header */}
              <div className="gradient-primary p-8 text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-32 h-32">
                    <Avatar className="w-full h-full bg-card/20 border-4 border-card/30">
                      <AvatarFallback className="text-5xl font-bold text-card">
                        {user.firstName?.[0]?.toUpperCase() || user.email[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-accent text-card rounded-full p-2">
                    <Shield className="w-5 h-5" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-card mb-2">
                  {user.firstName} {user.lastName}
                </h2>
                <div className="flex items-center justify-center gap-4 text-card/90">
                  <Badge variant="secondary" className="bg-card/20 text-card border-card/30">
                    {user.role === 'loueur' ? 'Loueur' : user.role === 'locataire' ? 'Locataire' : 'Admin'}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">France</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      Membre depuis 2024
                    </span>
                  </div>
                </div>
              </div>

              {/* Form Section */}
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground mb-2">
                      Informations personnelles
                    </h3>
                    <p className="text-muted-foreground">
                      Mettez à jour vos informations de profil
                    </p>
                  </div>
                  {!isEditing && (
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                      className="gap-2 hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </Button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-sm font-medium">Prénom</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="pl-10 h-12 border-2 focus:border-primary transition-colors"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-sm font-medium">Nom</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="pl-10 h-12 border-2 focus:border-primary transition-colors"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="pl-10 h-12 border-2 focus:border-primary transition-colors"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">Téléphone</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="pl-10 h-12 border-2 focus:border-primary transition-colors"
                          placeholder="06 12 34 56 78"
                        />
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button onClick={handleSave} className="gap-2 h-12 px-8">
                        <Save className="w-4 h-4" />
                        Enregistrer les modifications
                      </Button>
                      <Button variant="outline" onClick={handleCancel} className="gap-2 h-12 px-8">
                        <X className="w-4 h-4" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div>
                          <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Prénom
                          </p>
                          <p className="font-semibold text-lg">{user.firstName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            Email
                          </p>
                          <p className="font-semibold text-lg">{user.email}</p>
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div>
                          <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Nom
                          </p>
                          <p className="font-semibold text-lg">{user.lastName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            Téléphone
                          </p>
                          <p className="font-semibold text-lg">
                            {user.phone || "Non renseigné"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="card-elevated border-0 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Settings className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Paramètres</h3>
                <p className="text-sm text-muted-foreground">Préférences et confidentialité</p>
              </CardContent>
            </Card>

            <Card className="card-elevated border-0 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold mb-2">Avis</h3>
                <p className="text-sm text-muted-foreground">Consultez vos avis</p>
              </CardContent>
            </Card>

            <Card className="card-elevated border-0 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogOut className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold mb-2">Déconnexion</h3>
                <p className="text-sm text-muted-foreground">Se déconnecter</p>
              </CardContent>
            </Card>
          </div>

          {/* Danger Zone */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-6 h-6 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-destructive mb-2">
                      Zone de danger
                    </h4>
                    <p className="text-muted-foreground mb-6">
                      La suppression de votre compte est définitive. Toutes vos
                      données seront supprimées et cette action ne peut pas être
                      annulée.
                    </p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="destructive" className="gap-2">
                          <Trash2 className="w-4 h-4" />
                          Supprimer mon compte
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Supprimer votre compte</DialogTitle>
                          <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer votre compte ?
                            Cette action est irréversible et toutes vos données
                            seront définitivement supprimées.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setIsDeleting(false)}
                          >
                            Annuler
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={handleDeleteAccount}
                            disabled={isDeleting}
                          >
                            {isDeleting
                              ? "Suppression..."
                              : "Oui, supprimer mon compte"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
