import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  Drill,
  Camera,
  Tent,
  Speaker,
  Dumbbell,
  Laptop,
  ChefHat,
  Flower2,
  Car,
  PartyPopper,
  Baby,
  Gamepad2,
  Music,
  Shirt,
  Bike,
  Plane,
  ArrowRight,
  Search,
  Package,
} from "lucide-react";

const categories = [
  {
    id: "bricolage",
    name: "Bricolage",
    description: "Perceuses, scies, échelles et tout l'outillage nécessaire",
    icon: Drill,
    count: 2453,
    color: "from-amber-500 to-orange-600",
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400",
  },
  {
    id: "photo-video",
    name: "Photo & Vidéo",
    description: "Appareils photo, caméras, drones et accessoires",
    icon: Camera,
    count: 1876,
    color: "from-pink-500 to-rose-600",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
  },
  {
    id: "camping",
    name: "Camping",
    description: "Tentes, sacs de couchage, réchauds et équipement outdoor",
    icon: Tent,
    count: 1654,
    color: "from-green-500 to-emerald-600",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400",
  },
  {
    id: "sono-musique",
    name: "Sono & Musique",
    description: "Enceintes, tables de mixage, microphones et instruments",
    icon: Speaker,
    count: 1432,
    color: "from-purple-500 to-violet-600",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400",
  },
  {
    id: "sport",
    name: "Sport",
    description: "Vélos, skis, planches de surf et équipements sportifs",
    icon: Dumbbell,
    count: 2134,
    color: "from-blue-500 to-cyan-600",
    image: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?w=400",
  },
  {
    id: "electronique",
    name: "Électronique",
    description: "Consoles, projecteurs, ordinateurs et gadgets high-tech",
    icon: Laptop,
    count: 1987,
    color: "from-slate-500 to-zinc-600",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400",
  },
  {
    id: "cuisine",
    name: "Cuisine",
    description: "Robots, plancha, machines à raclette et ustensiles",
    icon: ChefHat,
    count: 1123,
    color: "from-red-500 to-rose-600",
    image: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=400",
  },
  {
    id: "jardinage",
    name: "Jardinage",
    description: "Tondeuses, taille-haies, motoculteurs et outils de jardin",
    icon: Flower2,
    count: 876,
    color: "from-lime-500 to-green-600",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
  },
  {
    id: "vehicules",
    name: "Véhicules",
    description: "Voitures, utilitaires, remorques et deux-roues",
    icon: Car,
    count: 654,
    color: "from-gray-500 to-slate-600",
    image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400",
  },
  {
    id: "evenements",
    name: "Événements",
    description: "Barnums, tables, chaises, décorations et vaisselle",
    icon: PartyPopper,
    count: 1543,
    color: "from-yellow-500 to-amber-600",
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400",
  },
  {
    id: "bebe-enfant",
    name: "Bébé & Enfant",
    description: "Poussettes, lits parapluie, sièges auto et jouets",
    icon: Baby,
    count: 765,
    color: "from-pink-400 to-fuchsia-500",
    image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400",
  },
  {
    id: "jeux-video",
    name: "Jeux vidéo",
    description: "Consoles, casques VR, manettes et jeux",
    icon: Gamepad2,
    count: 987,
    color: "from-indigo-500 to-purple-600",
    image: "https://images.unsplash.com/photo-1493711662062-fa541f7f3d24?w=400",
  },
  {
    id: "instruments",
    name: "Instruments",
    description: "Guitares, pianos, batteries et instruments à vent",
    icon: Music,
    count: 543,
    color: "from-orange-500 to-red-600",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400",
  },
  {
    id: "mode",
    name: "Mode & Luxe",
    description: "Vêtements de cérémonie, sacs de luxe et bijoux",
    icon: Shirt,
    count: 1234,
    color: "from-fuchsia-500 to-pink-600",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400",
  },
  {
    id: "velo",
    name: "Vélos",
    description: "VTT, vélos électriques, vélos de route et accessoires",
    icon: Bike,
    count: 1654,
    color: "from-teal-500 to-cyan-600",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400",
  },
  {
    id: "voyage",
    name: "Voyage",
    description: "Valises, sacs à dos, accessoires et équipements de voyage",
    icon: Plane,
    count: 432,
    color: "from-sky-500 to-blue-600",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400",
  },
];

const Categories = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
            Toutes les catégories
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Explorez nos {categories.length} catégories et trouvez l'objet
            parfait pour votre prochain projet. Louez en toute confiance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/annonces">
              <Button size="lg" className="h-12 px-8">
                <Search className="w-4 h-4 mr-2" />
                Chercher un objet
              </Button>
            </Link>
            <Link to={isAuthenticated ? "/publier" : "/inscription"}>
              <Button size="lg" variant="outline" className="h-12 px-8">
                <Package className="w-4 h-4 mr-2" />
                Proposer un objet
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Parcourez par thématique</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Chaque catégorie regroupe des milliers d'objets vérifiés par notre communauté.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/annonces?category=${category.id}`}
                className="group relative bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {/* Image */}
                <div className="aspect-[4/3] relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-60 group-hover:opacity-70 transition-opacity`}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <category.icon className="w-16 h-16 text-white drop-shadow-lg" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {category.count.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {category.description}
                  </p>
                  <div className="mt-4 flex items-center text-primary font-medium text-sm group-hover:gap-2 transition-all">
                    Explorer
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Categories;
