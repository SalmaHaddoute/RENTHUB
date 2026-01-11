import { Search, Calendar, Banknote, Star } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Trouvez",
    description: "Parcourez des milliers d'annonces et trouvez l'objet parfait près de chez vous.",
    color: "from-primary to-primary/80",
  },
  {
    icon: Calendar,
    title: "Réservez",
    description: "Sélectionnez vos dates et envoyez une demande de réservation au propriétaire.",
    color: "from-secondary to-secondary/80",
  },
  {
    icon: Banknote,
    title: "Payez en espèces",
    description: "Paiement simple et direct en espèces lors de la récupération de l'objet.",
    color: "from-accent to-accent/80",
  },
  {
    icon: Star,
    title: "Évaluez",
    description: "Partagez votre expérience et aidez la communauté avec votre avis.",
    color: "from-primary to-secondary",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Louer un objet sur RentHub est simple, rapide et sécurisé
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {steps.map((step, index) => (
            <div 
              key={step.title} 
              className="relative text-center group"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-border to-transparent" />
              )}

              {/* Step Number */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-muted flex items-center justify-center font-display font-bold text-sm text-muted-foreground">
                {index + 1}
              </div>

              {/* Icon */}
              <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                <step.icon className="w-9 h-9 text-card" />
              </div>

              {/* Content */}
              <h3 className="font-display font-bold text-xl text-foreground mb-3">
                {step.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
