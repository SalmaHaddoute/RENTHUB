import { Link } from "react-router-dom";
import {
  Camera,
  Drill,
  Gamepad2,
  Car,
  Tent,
  Dumbbell,
  Speaker,
  Baby,
  Laptop,
  ArrowRight,
} from "lucide-react";

const categories = [
  {
    id: "electronique",
    name: "Électronique",
    icon: Laptop,
    count: 3240,
    color: "from-blue-500 to-blue-600",
  },
  {
    id: "bricolage",
    name: "Bricolage",
    icon: Drill,
    count: 2180,
    color: "from-amber-500 to-orange-500",
  },
  {
    id: "jeux-video",
    name: "Jeux vidéo",
    icon: Gamepad2,
    count: 1890,
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "vehicules",
    name: "Véhicules",
    icon: Car,
    count: 1560,
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: "camping",
    name: "Camping",
    icon: Tent,
    count: 980,
    color: "from-green-500 to-green-600",
  },
  {
    id: "sport",
    name: "Sport",
    icon: Dumbbell,
    count: 2340,
    color: "from-red-500 to-rose-500",
  },
  {
    id: "sono-musique",
    name: "Sono & Musique",
    icon: Speaker,
    count: 870,
    color: "from-pink-500 to-pink-600",
  },
  {
    id: "bebe-enfant",
    name: "Bébé & Enfant",
    icon: Baby,
    count: 1120,
    color: "from-sky-400 to-blue-500",
  },
];

const CategoriesSection = () => {
  return (
    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-3">
              Explorez par catégorie
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl">
              Trouvez facilement ce dont vous avez besoin parmi nos milliers
              d'annonces
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
          >
            Voir toutes les catégories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/annonces?category=${category.id}`}
              className="group relative bg-card rounded-2xl p-6 card-elevated hover:scale-[1.02] transition-all duration-300"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Icon */}
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <category.icon className="w-7 h-7 text-card" />
              </div>

              {/* Content */}
              <h3 className="font-display font-semibold text-lg text-foreground mb-1">
                {category.name}
              </h3>
              <p className="text-muted-foreground text-sm">
                {category.count.toLocaleString()} annonces
              </p>

              {/* Arrow */}
              <div className="absolute top-6 right-6 w-8 h-8 rounded-full bg-muted flex items-center justify-center opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
                <ArrowRight className="w-4 h-4 text-foreground" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
