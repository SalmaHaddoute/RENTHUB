import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    content: "J'ai loué un appareil photo pour mon voyage et c'était parfait ! Le propriétaire était super réactif et l'objet en parfait état. Je recommande à 100%.",
    author: "Claire D.",
    role: "Locataire",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop",
    rating: 5,
  },
  {
    id: 2,
    content: "Grâce à RentHub, je rentabilise ma perceuse et mes outils de bricolage. J'ai déjà gagné plus de 500€ en 3 mois. L'application est vraiment intuitive.",
    author: "Marc T.",
    role: "Loueur",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop",
    rating: 5,
  },
  {
    id: 3,
    content: "Le système de paiement est vraiment sécurisé, je me sens en confiance pour louer mes affaires. Le support client est également très réactif.",
    author: "Sophie M.",
    role: "Loueur & Locataire",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-20 lg:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Ce qu'ils disent de nous
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Rejoignez une communauté de milliers de membres satisfaits
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="bg-card rounded-2xl p-8 card-elevated relative"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Quote Icon */}
              <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Quote className="w-5 h-5 text-primary" />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-6">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-accent text-accent" />
                ))}
              </div>

              {/* Content */}
              <p className="text-foreground leading-relaxed mb-8">
                "{testimonial.content}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.author}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-display font-semibold text-foreground">
                    {testimonial.author}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-16 flex flex-wrap justify-center items-center gap-8 lg:gap-16">
          <div className="text-center">
            <div className="font-display text-4xl font-bold text-foreground mb-1">25K+</div>
            <div className="text-muted-foreground">Membres actifs</div>
          </div>
          <div className="w-px h-12 bg-border hidden md:block" />
          <div className="text-center">
            <div className="font-display text-4xl font-bold text-foreground mb-1">50K+</div>
            <div className="text-muted-foreground">Locations réussies</div>
          </div>
          <div className="w-px h-12 bg-border hidden md:block" />
          <div className="text-center">
            <div className="font-display text-4xl font-bold text-foreground mb-1">4.8/5</div>
            <div className="text-muted-foreground">Note moyenne</div>
          </div>
          <div className="w-px h-12 bg-border hidden md:block" />
          <div className="text-center">
            <div className="font-display text-4xl font-bold text-foreground mb-1">100%</div>
            <div className="text-muted-foreground">Paiements sécurisés</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
