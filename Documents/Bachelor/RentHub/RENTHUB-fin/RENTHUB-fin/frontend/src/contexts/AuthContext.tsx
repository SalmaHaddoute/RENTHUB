import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient from "../api";

export type UserRole = "admin" | "locataire" | "loueur";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole | null;
  phone?: string;
  password?: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: Omit<User, "id" | "token"> & { password: string; role?: UserRole }) => Promise<void>;
  updateRole: (role: UserRole) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("renthub_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await apiClient.login(email, password);
      const loggedUser: User = {
        id: data.user._id,
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        role: data.user.role,
        phone: data.user.phoneNumber,
        token: data.token,
      };
      setUser(loggedUser);
      localStorage.setItem("renthub_user", JSON.stringify(loggedUser));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Omit<User, "id" | "token"> & { password: string; role?: UserRole }) => {
    setIsLoading(true);
    try {
      const data = await apiClient.register({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        phoneNumber: userData.phone,
        role: userData.role ?? undefined,
      });
      const newUser: User = {
        id: data.user._id,
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        role: data.user.role,
        phone: data.user.phoneNumber,
        token: data.token,
      };
      setUser(newUser);
      localStorage.setItem("renthub_user", JSON.stringify(newUser));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : "Erreur d'inscription");
    } finally {
      setIsLoading(false);
    }
  };

  const updateRole = async (role: UserRole) => {
    if (!user) return;
    setIsLoading(true);
    try {
      // Mettre à jour le rôle directement dans le contexte et localStorage
      const updatedUser: User = { ...user, role };
      setUser(updatedUser);
      localStorage.setItem("renthub_user", JSON.stringify(updatedUser));
      
      // Tenter de mettre à jour en base de données (optionnel pour l'instant)
      try {
        await apiClient.updateUser(user.id, { role });
      } catch (apiError) {
        console.warn("Mise à jour du rôle en base échouée:", apiError);
        // On continue même si l'API échoue
      }
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : "Erreur de mise à jour du rôle");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("renthub_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        role: user?.role || null,
        isAuthenticated: !!user,
        login,
        signup,
        updateRole,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
