import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
  Search,
  Calendar,
  Handshake,
  Star,
  Shield,
  Clock,
  Banknote,
  MessageCircle,
  ArrowRight,
  Package,
  Users,
  TrendingUp,
  Heart,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";


const steps = [
  {
    step: 1,
    title: "Recherchez",
    description:
      "Parcourez des milliers d'objets disponibles près de chez vous. Utilisez les filtres pour trouver exactement ce dont vous avez besoin.",
    icon: Search,
    color: "bg-primary",
  },
  {
    step: 2,
    title: "Réservez",
    description:
      "Sélectionnez vos dates et envoyez une demande de réservation au propriétaire. Vous pouvez aussi lui poser des questions avant de réserver.",
    icon: Calendar,
    color: "bg-secondary",
  },
  {
    step: 3,
    title: "Récupérez",
    description:
      "Retrouvez le propriétaire au point de rendez-vous convenu. Vérifiez l'état de l'objet et signez le contrat de location.",
    icon: Handshake,
    color: "bg-primary",
  },
  {
    step: 4,
    title: "Profitez & Évaluez",
    description:
      "Utilisez l'objet pendant toute la durée de la location. À la fin, laissez un avis pour aider la communauté.",
    icon: Star,
    color: "bg-secondary",
  },
];

const benefits = [
  {
    icon: Shield,
    title: "Transactions sécurisées",
    description:
      "Validation des réservations par notre équipe et vérification des utilisateurs.",
  },
  {
    icon: Clock,
    title: "Réponse rapide",
    description:
      "La plupart des propriétaires répondent en moins d'une heure.",
  },
  {
    icon: Banknote,
    title: "Paiement en espèces",
    description:
      "Paiement simple et direct en espèces lors de la récupération de l'objet.",
  },
  {
    icon: MessageCircle,
    title: "Communication directe",
    description:
      "Contactez directement le propriétaire une fois votre réservation validée.",
  },
];

const ownerBenefits = [
  {
    icon: TrendingUp,
    title: "Rentabilisez vos objets",
    description: "Gagnez de l'argent avec les objets que vous n'utilisez pas.",
  },
  {
    icon: Users,
    title: "Communauté de confiance",
    description: "Profils vérifiés et système d'avis pour plus de sérénité.",
  },
  {
    icon: Package,
    title: "Gestion simplifiée",
    description:
      "Tableau de bord intuitif pour gérer vos annonces et réservations.",
  },
  {
    icon: Heart,
    title: "Économie circulaire",
    description:
      "Contribuez à un mode de consommation plus responsable et durable.",
  },
];

const faqs = [
  {
    question: "Comment fonctionne l'assurance ?",
    answer:
      "Chaque location est couverte par notre assurance partenaire. En cas de dommage ou de vol, vous êtes protégé jusqu'à 2000€ par objet.",
  },
  {
    question: "Comment sont gérés les paiements ?",
    answer:
      "Le paiement se fait en espèces lors de la récupération de l'objet. Une fois votre réservation validée par l'admin, vous recevez le numéro de téléphone du propriétaire pour organiser le rendez-vous.",
  },
  {
    question: "Que se passe-t-il en cas d'annulation ?",
    answer:
      "Les conditions d'annulation varient selon le propriétaire. Généralement, une annulation gratuite est possible jusqu'à 48h avant le début de la location.",
  },
  {
    question: "Comment contacter le support ?",
    answer:
      "Notre équipe est disponible 7j/7 par chat, email ou téléphone. Nous répondons généralement en moins de 2 heures.",
  },
];

const HowItWorksPage = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
            Comment ça marche ?
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Louez ce dont vous avez besoin ou rentabilisez vos objets en
            quelques clics. Simple, sécurisé et économique.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/annonces">
              <Button size="lg">
                <Search className="w-4 h-4 mr-2" />
                Chercher un objet
              </Button>
            </Link>
            <Link to={isAuthenticated ? "/publier" : "/inscription"}>
              <Button size="lg" variant="outline">
                <Package className="w-4 h-4 mr-2" />
                Proposer un objet
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">
            Louez en 4 étapes simples
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={step.step} className="relative">
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-border">
                    <ArrowRight className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                )}
                <div className="text-center">
                  <div
                    className={`w-24 h-24 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}
                  >
                    <step.icon className="w-10 h-10 text-white" />
                  </div>
                  <div className="text-sm font-semibold text-primary mb-2">
                    Étape {step.step}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for Renters */}
      <section className="py-16 sm:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Pourquoi louer sur RentHub ?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Une plateforme pensée pour vous simplifier la vie
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <benefit.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for Owners */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">
                Devenez loueur sur RentHub
              </h2>
              <p className="text-muted-foreground mb-8">
                Vos objets prennent la poussière ? Transformez-les en source de
                revenus. Rejoignez des milliers de loueurs qui gagnent de
                l'argent chaque mois.
              </p>
              <div className="space-y-4 mb-8">
                {ownerBenefits.map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-secondary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{benefit.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to={isAuthenticated ? "/publier" : "/inscription"}>
                <Button size="lg">
                  Publier ma première annonce
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=600"
                alt="Loueur heureux"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-card rounded-xl border border-border p-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">+450€</div>
                    <div className="text-sm text-muted-foreground">
                      Revenu moyen/mois
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HowItWorksPage;
