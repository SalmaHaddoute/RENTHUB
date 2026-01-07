import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, HeartHandshake } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

const benefits = [
  { icon: Shield, text: "Paiements sécurisés" },
  { icon: Zap, text: "Location en quelques clics" },
  { icon: HeartHandshake, text: "Communauté de confiance" },
];

const CTASection = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return null;

  return (
    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl gradient-primary overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-card rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-secondary rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>

          <div className="relative z-10 px-8 py-16 lg:px-16 lg:py-20 text-center">
            {/* Headline */}
            <h2 className="font-display text-3xl lg:text-5xl font-bold text-card mb-6 max-w-3xl mx-auto">
              Prêt à rejoindre la communauté ?
            </h2>
            <p className="text-card/80 text-lg lg:text-xl mb-10 max-w-2xl mx-auto">
              Inscrivez-vous gratuitement et commencez à louer ou à proposer vos objets dès aujourd'hui.
            </p>

            {/* Benefits */}
            <div className="flex flex-wrap justify-center gap-6 lg:gap-10 mb-10">
              {benefits.map((benefit) => (
                <div key={benefit.text} className="flex items-center gap-2 text-card/90">
                  <benefit.icon className="w-5 h-5" />
                  <span className="font-medium">{benefit.text}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="xl" asChild>
                <Link to="/inscription">
                  Créer mon compte gratuit
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button variant="hero-outline" size="xl" asChild>
                <Link to="/annonces">
                  Parcourir les annonces
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
