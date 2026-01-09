import { useState, useEffect, useCallback } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Star,
  Eye,
  Bell,
  Clock,
  Flag
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/api";

interface AdminMessage {
  _id: string;
  title: string;
  message: string;
  type: "review_warning" | "review_deleted" | "review_flagged";
  reviewId?: string;
  reviewDetails?: {
    rating: number;
    comment: string;
    user: {
      firstName: string;
      lastName: string;
    };
    listing: {
      title: string;
      _id: string;
    };
  };
  createdAt: string;
  read: boolean;
  flagged?: boolean;
}

const Reclamations = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "read" | "flagged">("all");

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      // @ts-expect-error - API method to be implemented
      const response = await apiClient.getAdminMessages();
      setMessages(response.messages || []);
    } catch (error) {
      console.error("Error fetching admin messages:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les messages de l'admin.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const markAsRead = async (messageId: string) => {
    try {
      // @ts-expect-error - API method to be implemented
      await apiClient.markMessageAsRead(messageId);
      setMessages(prev => 
        prev.map(msg => 
          msg._id === messageId ? { ...msg, read: true } : msg
        )
      );
      toast({
        title: "Message marqué comme lu",
        description: "Le message a été marqué comme lu.",
      });
    } catch (error) {
      console.error("Error marking message as read:", error);
      toast({
        title: "Erreur",
        description: "Impossible de marquer le message comme lu.",
        variant: "destructive",
      });
    }
  };

  const getStatusConfig = (status: string, flagged?: boolean) => {
    if (flagged) {
      return {
        label: "Signalé",
        color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
        icon: Flag,
      };
    }
    switch (status) {
      case "unread":
        return {
          label: "Non lu",
          color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
          icon: Bell,
        };
      case "read":
        return {
          label: "Lu",
          color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
          icon: CheckCircle,
        };
      default:
        return {
          label: status,
          color: "bg-muted text-muted-foreground",
          icon: Clock,
        };
    }
  };

  const filteredMessages = messages.filter(message => {
    if (filter === "all") return true;
    if (filter === "flagged") return message.flagged;
    if (filter === "unread") return !message.read;
    if (filter === "read") return message.read;
    return true;
  });

  const stats = [
    {
      title: "Non lus",
      value: messages.filter(m => !m.read).length,
      icon: Bell,
      color: "text-amber-500",
    },
    {
      title: "Lus",
      value: messages.filter(m => m.read).length,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Signalés",
      value: messages.filter(m => m.flagged).length,
      icon: Flag,
      color: "text-orange-500",
    },
    {
      title: "Total",
      value: messages.length,
      icon: MessageSquare,
      color: "text-blue-500",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement des messages...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Messages de l'Admin</h1>
          <p className="text-muted-foreground">
            Consultez les messages envoyés par l'administration concernant vos reviews.
          </p>
        </div>

       
        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            Tous
          </Button>
          <Button
            variant={filter === "unread" ? "default" : "outline"}
            onClick={() => setFilter("unread")}
          >
            Non lus
          </Button>
          <Button
            variant={filter === "read" ? "default" : "outline"}
            onClick={() => setFilter("read")}
          >
            Lus
          </Button>
          <Button
            variant={filter === "flagged" ? "default" : "outline"}
            onClick={() => setFilter("flagged")}
          >
            Signalés
          </Button>
        </div>

        {/* Messages List */}
        <Card>
          <CardHeader>
            <CardTitle>
              {filter === "all" && "Tous les messages"}
              {filter === "unread" && "Messages non lus"}
              {filter === "read" && "Messages lus"}
              {filter === "flagged" && "Messages signalés"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredMessages.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {filter === "all" && "Aucun message de l'admin"}
                  {filter === "unread" && "Aucun message non lu"}
                  {filter === "read" && "Aucun message lu"}
                  {filter === "flagged" && "Aucun message signalé"}
                </h3>
                <p className="text-muted-foreground">
                  {filter === "all" && "Vous n'avez reçu aucun message de l'admin pour le moment."}
                  {filter === "unread" && "Vous avez lu tous les messages de l'admin."}
                  {filter === "read" && "Vous n'avez pas encore lu de message de l'admin."}
                  {filter === "flagged" && "Aucun message n'a été signalé."}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredMessages.map((message) => {
                  const StatusIcon = getStatusConfig(message.read ? "read" : "unread", message.flagged).icon;
                  return (
                    <Card key={message._id} className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <Avatar className="w-12 h-12">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              AD
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">Administration</h4>
                              <Badge className={getStatusConfig(message.read ? "read" : "unread", message.flagged).color}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {getStatusConfig(message.read ? "read" : "unread", message.flagged).label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm text-muted-foreground">
                                {new Date(message.createdAt).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                            <h5 className="font-medium text-lg mb-2">{message.title}</h5>
                            <p className="text-muted-foreground mb-4">{message.message}</p>
                            
                            {message.reviewDetails && (
                              <div className="bg-muted p-4 rounded-lg mb-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <Star className="w-4 h-4 text-yellow-400" />
                                  <span className="text-sm font-medium">Review concernée</span>
                                </div>
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="flex items-center">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                          i < (message.reviewDetails.rating || 0)
                                            ? "fill-yellow-400 text-yellow-400"
                                            : "text-gray-300"
                                        }`}
                                      />
                                    ))}
                                    <span className="ml-1 text-sm font-medium">{message.reviewDetails.rating}</span>
                                  </div>
                                  <span className="text-sm text-muted-foreground">
                                    Par {message.reviewDetails.user.firstName} {message.reviewDetails.user.lastName}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground italic mb-2">
                                  "{message.reviewDetails.comment}"
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Annonce: {message.reviewDetails.listing.title}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!message.read && (
                            <Button
                              size="sm"
                              onClick={() => markAsRead(message._id)}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Marquer comme lu
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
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

export default Reclamations;
