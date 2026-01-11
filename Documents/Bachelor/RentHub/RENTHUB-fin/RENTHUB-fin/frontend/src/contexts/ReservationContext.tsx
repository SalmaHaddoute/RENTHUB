import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiClient from "@/api";
import { useAuth } from "@/contexts/AuthContext";

export type ReservationStatus = "pending" | "approved" | "confirmed" | "rejected" | "completed" | "cancelled";

export interface Reservation {
  _id: string;
  listing: {
    _id: string;
    title: string;
    price: number;
    images: string[];
    location: string;
  };
  renter: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
  };
  owner: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
  };
  startDate: string;
  endDate: string;
  totalPrice: number;
  totalDays: number;
  status: ReservationStatus;
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
}

interface ReservationContextType {
  reservations: Reservation[];
  createReservation: (reservationData: {
    listingId: string;
    startDate: string;
    endDate: string;
  }) => Promise<void>;
  updateReservationStatus: (id: string, status: ReservationStatus) => Promise<void>;
  getReservationsByListing: (listingId: string) => Reservation[];
  getReservationsByRenter: (renterId: string) => Reservation[];
  getReservationsByOwner: (ownerId: string) => Reservation[];
  canSeePhone: (listingId: string, userId: string) => boolean;
  loading: boolean;
  refreshReservations: () => Promise<void>;
}

const ReservationContext = createContext<ReservationContextType | undefined>(undefined);

export const ReservationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshReservations = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const reservationsData = await apiClient.getReservations();
      setReservations(reservationsData);
    } catch (error: unknown) {
      // Si l'erreur est une session expirée, ne pas l'afficher
      if (error instanceof Error && error.message?.includes('Session expirée')) {
        return;
      }
      console.error("Error fetching reservations:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshReservations();
  }, [refreshReservations]);

  const createReservation = async (reservationData: {
    listingId: string;
    startDate: string;
    endDate: string;
  }) => {
    try {
      await apiClient.createReservation(reservationData);
      await refreshReservations();
    } catch (error) {
      console.error("Error creating reservation:", error);
      throw error;
    }
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    try {
      await apiClient.updateReservation(id, { status });
      await refreshReservations();
    } catch (error) {
      console.error("Error updating reservation:", error);
      throw error;
    }
  };

  const getReservationsByListing = (listingId: string) => {
    return reservations.filter((r) => r.listing && r.listing._id === listingId);
  };

  const getReservationsByRenter = (renterId: string) => {
    return reservations.filter((r) => r.renter && r.renter._id === renterId);
  };

  const getReservationsByOwner = (ownerId: string) => {
    return reservations.filter((r) => r.owner && r.owner._id === ownerId);
  };

  const canSeePhone = (listingId: string, userId: string): boolean => {
    // Check if user has a confirmed reservation for this listing (approved by admin AND confirmed by owner)
    const userReservation = reservations.find(
      (r) => r.listing && r.listing._id === listingId && r.renter && r.renter._id === userId && r.status === 'confirmed'
    );
    return !!userReservation;
  };

  return (
    <ReservationContext.Provider
      value={{
        reservations,
        createReservation,
        updateReservationStatus,
        getReservationsByListing,
        getReservationsByRenter,
        getReservationsByOwner,
        canSeePhone,
        loading,
        refreshReservations,
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
};

export const useReservations = () => {
  const context = useContext(ReservationContext);
  if (context === undefined) {
    throw new Error("useReservations must be used within a ReservationProvider");
  }
  return context;
};

