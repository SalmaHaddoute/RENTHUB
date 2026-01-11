import { useState, useEffect, useCallback } from 'react';
import apiClient, { Listing, Reservation, User } from '../api';

// Hook pour les listings
export const useListings = (params?: {
  status?: string;
  category?: string;
  q?: string;
}) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getListings(params);
      setListings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  }, [params?.status, params?.category, params?.q]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return { listings, loading, error, refetch: fetchListings };
};

// Hook pour un listing spécifique
export const useListing = (id: string) => {
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchListing = async () => {
      try {
        setLoading(true);
        const data = await apiClient.getListingById(id);
        setListing(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  return { listing, loading, error };
};

// Hook pour les réservations
export const useReservations = (params?: {
  status?: string;
  listingId?: string;
  renterId?: string;
  ownerId?: string;
}) => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getReservations(params);
      setReservations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  }, [params?.status, params?.listingId, params?.renterId, params?.ownerId]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  return { reservations, loading, error, refetch: () => fetchReservations() };
};

// Hook pour les utilisateurs
export const useUsers = (params?: {
  role?: string;
  page?: number;
  limit?: number;
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getUsers(params);
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  }, [params?.role, params?.page, params?.limit]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, loading, error, refetch: () => fetchUsers() };
};

// Hook pour les mutations (créer, modifier, supprimer)
export const useListingMutation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createListing = async (listingData: Partial<Listing>) => {
    try {
      setLoading(true);
      setError(null);
      return await apiClient.createListing(listingData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateListing = async (id: string, listingData: Partial<Listing>) => {
    try {
      setLoading(true);
      setError(null);
      return await apiClient.updateListing(id, listingData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteListing = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      return await apiClient.deleteListing(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createListing, updateListing, deleteListing, loading, error };
};

export const useReservationMutation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createReservation = async (reservationData: Partial<Reservation>) => {
    try {
      setLoading(true);
      setError(null);
      return await apiClient.createReservation(reservationData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateReservation = async (id: string, reservationData: Partial<Reservation>) => {
    try {
      setLoading(true);
      setError(null);
      return await apiClient.updateReservation(id, reservationData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createReservation, updateReservation, loading, error };
};
