import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Upload,
  X,
  Camera,
  MapPin,
  Euro,
  Package,
  FileText,
  Settings,
  Check,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/api";

const categories = [
  { value: "Véhicules", label: "Véhicules" },
  { value: "Équipement de maison", label: "Équipement de maison" },
  { value: "Électronique", label: "Électronique" },
  { value: "Événements", label: "Événements" },
  { value: "Sports et Loisirs", label: "Sports et Loisirs" },
  { value: "Vêtements et Accessoires", label: "Vêtements et Accessoires" },
  { value: "Outillage", label: "Outillage" },
  { value: "Autres", label: "Autres" },
];

const steps = [
  { id: 1, title: "Informations", icon: FileText },
  { id: 2, title: "Photos", icon: Camera },
  { id: 3, title: "Tarification", icon: Euro },
  { id: 4, title: "Options", icon: Settings },
];

const CreateListing = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    location: "",
    address: "",
    price: "",
    deposit: "",
    minDays: "1",
    maxDays: "30",
    delivery: false,
    insurance: false,
    instantBooking: false,
    features: [] as string[],
    rules: [] as string[],
  });

  const [featureInput, setFeatureInput] = useState("");
  const [ruleInput, setRuleInput] = useState("");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const addRule = () => {
    if (ruleInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        rules: [...prev.rules, ruleInput.trim()],
      }));
      setRuleInput("");
    }
  };

  const removeRule = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour créer une annonce",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const listingData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: parseFloat(formData.price),
        deposit: parseFloat(formData.deposit),
        location: formData.location,
        address: formData.address,
        images: images,
        features: formData.features || [],
        rules: formData.rules || [],
        availability: {
          minDays: parseInt(formData.minDays),
          maxDays: parseInt(formData.maxDays),
        },
        options: {
          delivery: formData.delivery,
          insurance: formData.insurance,
          instantBooking: formData.instantBooking,
        },
        status: "published" as const,
      };

      await apiClient.createListing(listingData);
      
      toast({
        title: "Annonce créée avec succès !",
        description: "Votre annonce est maintenant en ligne.",
      });
      navigate("/mes-annonces");
    } catch (error) {
      console.error("Erreur création annonce:", error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue lors de la création de l'annonce",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="title" className="text-base font-medium">
                Titre de l'annonce *
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Ex: Canon EOS R5 - Kit complet"
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Un titre clair et précis attire plus de locataires
              </p>
            </div>

            <div>
              <Label className="text-base font-medium">Catégorie *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Sélectionnez une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description" className="text-base font-medium">
                Description *
              </Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Décrivez votre objet en détail : état, accessoires inclus, utilisation recommandée..."
                rows={6}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Minimum 50 caractères
              </p>
            </div>

            <div>
              <Label htmlFor="location" className="text-base font-medium">
                Localisation *
              </Label>
              <div className="relative mt-2">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Ville ou code postal"
                  className="pl-11"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address" className="text-base font-medium">
                Adresse complète
              </Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Numéro, rue, appartement (optionnel)"
                className="mt-2"
              />
            </div>

            <div>
              <Label className="text-base font-medium">Caractéristiques</Label>
              <p className="text-sm text-muted-foreground mt-1 mb-2">
                Ajoutez les caractéristiques principales de votre objet
              </p>
              <div className="flex gap-2 mb-2">
                <Input
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Ex: Bluetooth, 4K, Étanche..."
                  onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                  className="flex-1"
                />
                <Button onClick={addFeature} type="button" variant="outline">
                  Ajouter
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.features.map((feature, index) => (
                  <div
                    key={index}
                    className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {feature}
                    <button
                      onClick={() => removeFeature(index)}
                      className="text-primary/60 hover:text-primary"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">Règles de location</Label>
              <p className="text-sm text-muted-foreground mt-1 mb-2">
                Définissez les conditions et restrictions
              </p>
              <div className="flex gap-2 mb-2">
                <Input
                  value={ruleInput}
                  onChange={(e) => setRuleInput(e.target.value)}
                  placeholder="Ex: Non-fumeur, Pas d'animaux..."
                  onKeyPress={(e) => e.key === 'Enter' && addRule()}
                  className="flex-1"
                />
                <Button onClick={addRule} type="button" variant="outline">
                  Ajouter
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.rules.map((rule, index) => (
                  <div
                    key={index}
                    className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {rule}
                    <button
                      onClick={() => removeRule(index)}
                      className="text-orange-600 hover:text-orange-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Photos *</Label>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Ajoutez jusqu'à 10 photos. La première sera l'image principale.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-xl overflow-hidden border border-border group"
                  >
                    <img
                      src={image}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 w-8 h-8 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                        Principale
                      </div>
                    )}
                  </div>
                ))}

                {images.length < 10 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-accent/50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-2">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Ajouter
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="bg-accent/50 rounded-xl p-4">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Conseils photo
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Utilisez une bonne lumière naturelle</li>
                <li>• Montrez l'objet sous différents angles</li>
                <li>• Incluez tous les accessoires</li>
                <li>• Photographiez les éventuels défauts</li>
              </ul>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="price" className="text-base font-medium">
                  Prix par jour *
                </Label>
                <div className="relative mt-2">
                  <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="pl-11"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="deposit" className="text-base font-medium">
                  Caution
                </Label>
                <div className="relative mt-2">
                  <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="deposit"
                    name="deposit"
                    type="number"
                    value={formData.deposit}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="pl-11"
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="minDays" className="text-base font-medium">
                  Durée minimum
                </Label>
                <Select
                  value={formData.minDays}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, minDays: value }))
                  }
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 5, 7].map((days) => (
                      <SelectItem key={days} value={days.toString()}>
                        {days} jour{days > 1 ? "s" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="maxDays" className="text-base font-medium">
                  Durée maximum
                </Label>
                <Select
                  value={formData.maxDays}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, maxDays: value }))
                  }
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[7, 14, 30, 60, 90].map((days) => (
                      <SelectItem key={days} value={days.toString()}>
                        {days} jours
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="bg-accent/50 rounded-xl p-4">
              <h4 className="font-medium mb-3">Estimation des revenus</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {Number(formData.price) * 4 || 0}€
                  </div>
                  <div className="text-sm text-muted-foreground">
                    4 locations/mois
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {Number(formData.price) * 8 || 0}€
                  </div>
                  <div className="text-sm text-muted-foreground">
                    8 locations/mois
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {Number(formData.price) * 12 || 0}€
                  </div>
                  <div className="text-sm text-muted-foreground">
                    12 locations/mois
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Options supplémentaires</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 border border-border rounded-xl hover:border-primary/50 transition-colors">
                <Checkbox
                  id="delivery"
                  checked={formData.delivery}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      delivery: checked as boolean,
                    }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="delivery" className="font-medium cursor-pointer">
                    Livraison possible
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Vous pouvez livrer l'objet au locataire (frais
                    supplémentaires à convenir)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border border-border rounded-xl hover:border-primary/50 transition-colors">
                <Checkbox
                  id="insurance"
                  checked={formData.insurance}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      insurance: checked as boolean,
                    }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="insurance" className="font-medium cursor-pointer">
                    Assurance incluse
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    L'objet est couvert par votre assurance personnelle
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border border-border rounded-xl hover:border-primary/50 transition-colors">
                <Checkbox
                  id="instantBooking"
                  checked={formData.instantBooking}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      instantBooking: checked as boolean,
                    }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="instantBooking" className="font-medium cursor-pointer">
                    Réservation instantanée
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Les locataires peuvent réserver sans votre validation
                    préalable
                  </p>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-card border border-border rounded-xl p-6 mt-8">
              <h3 className="text-lg font-semibold mb-4">Récapitulatif</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Titre</span>
                  <span className="font-medium">
                    {formData.title || "Non renseigné"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Catégorie</span>
                  <span className="font-medium">
                    {categories.find((c) => c.value === formData.category)
                      ?.label || "Non renseigné"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Localisation</span>
                  <span className="font-medium">
                    {formData.location || "Non renseigné"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prix/jour</span>
                  <span className="font-medium text-primary">
                    {formData.price ? `${formData.price}€` : "Non renseigné"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Photos</span>
                  <span className="font-medium">{images.length} photo(s)</span>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Publier une annonce
            </h1>
            <p className="text-muted-foreground mt-2">
              Remplissez les informations pour mettre votre objet en location
            </p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                      currentStep >= step.id
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`ml-3 font-medium hidden sm:inline ${
                      currentStep >= step.id
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.title}
                  </span>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-12 sm:w-24 h-0.5 mx-4 ${
                        currentStep > step.id ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <div className="bg-card rounded-2xl border border-border p-6 sm:p-8">
            {renderStep()}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Précédent
            </Button>

            {currentStep < 4 ? (
              <Button onClick={nextStep}>
                Suivant
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? (
                  "Publication en cours..."
                ) : (
                  <>
                    <Package className="w-4 h-4 mr-2" />
                    Publier l'annonce
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateListing;
