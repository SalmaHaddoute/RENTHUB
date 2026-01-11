import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  User,
  Store,
  ArrowRight,
  Package,
  Check,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, UserRole } from "@/contexts/AuthContext";

const SelectRole = () => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { updateRole, signup, login, user } = useAuth();
  const { toast } = useToast();

  const handleSelectRole = async (role: UserRole) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      if (!user) {
        const pending = localStorage.getItem("renthub_pending_signup");
        if (!pending) {
          throw new Error("Informations d'inscription manquantes");
        }
        const payload = JSON.parse(pending) as {
          email: string;
          firstName: string;
          lastName: string;
          phone: string;
          password: string;
        };
        
        // Créer le compte avec le rôle directement
        await signup({ ...payload, role });
        localStorage.removeItem("renthub_pending_signup");
      } else {
        // Mettre à jour le rôle de l'utilisateur existant
        await updateRole(role);
      }
      
      toast({
        title: "Rôle sélectionné !",
        description: `Bienvenue en tant que ${role === "locataire" ? "locataire" : "loueur"} !`,
      });

      // Navigate based on role
      if (role === "locataire") {
        navigate("/annonces");
      } else if (role === "loueur") {
        navigate("/tableau-de-bord");
      }
    } catch (error) {
      console.error("Erreur de sélection de rôle:", error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue lors de la sélection du rôle.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    {
      id: "locataire" as UserRole,
      title: "Locataire",
      icon: User,
      description: "Je veux louer des objets",
      features: [
        "Parcourez des milliers d'objets",
        "Réservez facilement",
        "Gérez vos locations",
        "Accès à vos favoris",
      ],
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
      hoverColor: "hover:border-blue-500/50",
    },
    {
      id: "loueur" as UserRole,
      title: "Loueur",
      icon: Store,
      description: "Je veux louer mes objets",
      features: [
        "Publiez vos objets",
        "Gérez vos annonces",
        "Suivez vos revenus",
        "Tableau de bord complet",
      ],
      color: "text-primary",
      bgColor: "bg-primary/10",
      borderColor: "border-primary/20",
      hoverColor: "hover:border-primary/50",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Content */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-8 xl:px-12 py-12">
        <div className="w-full max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Choisissez votre profil
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {user?.firstName
                ? `Bonjour ${user.firstName} ! `
                : ""}
              Sélectionnez le type de compte qui correspond à vos besoins
            </p>
          </div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;

              return (
                <Card
                  key={role.id}
                  className={`relative cursor-pointer transition-all duration-300 border-2 ${
                    isSelected
                      ? `${role.borderColor} ${role.bgColor} shadow-lg scale-[1.02]`
                      : "border-border hover:shadow-md"
                  } ${role.hoverColor}`}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <CardContent className="p-8">
                    {/* Check Icon */}
                    {isSelected && (
                      <div
                        className={`absolute top-4 right-4 w-8 h-8 rounded-full ${role.bgColor} flex items-center justify-center`}
                      >
                        <Check className={`w-5 h-5 ${role.color}`} />
                      </div>
                    )}

                    {/* Icon */}
                    <div
                      className={`w-16 h-16 rounded-xl ${role.bgColor} flex items-center justify-center mb-6 transition-transform ${
                        isSelected ? "scale-110" : ""
                      }`}
                    >
                      <Icon className={`w-8 h-8 ${role.color}`} />
                    </div>

                    {/* Title */}
                    <h3 className="text-2xl font-bold text-foreground mb-2">
                      {role.title}
                    </h3>

                    {/* Description */}
                    <p className="text-muted-foreground mb-6">
                      {role.description}
                    </p>

                    {/* Features */}
                    <ul className="space-y-3">
                      {role.features.map((feature, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-3 text-sm text-muted-foreground"
                        >
                          <div
                            className={`w-5 h-5 rounded-full ${role.bgColor} flex items-center justify-center flex-shrink-0`}
                          >
                            <Check className={`w-3 h-3 ${role.color}`} />
                          </div>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA Button */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="w-full sm:w-auto min-w-[200px]"
              onClick={() => selectedRole && handleSelectRole(selectedRole)}
              disabled={!selectedRole || isLoading}
            >
              {isLoading ? (
                "Chargement..."
              ) : (
                <>
                  Continuer
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>

          {/* Info Box */}
          <div className="mt-8 p-4 bg-accent/50 rounded-xl border border-border">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">
                  Vous pouvez changer de rôle plus tard
                </p>
                <p>
                  Vous pourrez toujours accéder aux fonctionnalités de l'autre
                  profil depuis votre compte.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Image */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary to-primary/80 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-primary-foreground">
          <div className="max-w-md text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-foreground/20 mb-8">
              <TrendingUp className="w-10 h-10" />
            </div>
            <h2 className="text-4xl font-bold mb-6">
              Rejoignez la communauté RentHub
            </h2>
            <p className="text-xl opacity-90 mb-8">
              Que vous souhaitiez louer ou mettre en location, nous avons la
              solution adaptée à vos besoins.
            </p>
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold">50k+</div>
                <div className="text-sm opacity-80">Utilisateurs</div>
              </div>
              <div>
                <div className="text-3xl font-bold">100k+</div>
                <div className="text-sm opacity-80">Annonces</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelectRole;
