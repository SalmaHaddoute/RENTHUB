// Configuration API pour RentHub
const API_BASE_URL = 'http://localhost:5000/api';

// Types pour les réponses API
export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'locataire' | 'loueur';
  phoneNumber?: string;
  avatar?: string;
  isAdmin: boolean;
  rating: number;
  reviewCount: number;
  verified: boolean;
  memberSince: string;
  responseTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface Listing {
  _id: string;
  owner: User;
  title: string;
  description: string;
  category: string;
  price: number;
  deposit: number;
  location: string;
  address?: string;
  images: string[];
  features: string[];
  rules: string[];
  availability: {
    minDays: number;
    maxDays: number;
  };
  options: {
    delivery: boolean;
    insurance: boolean;
    instantBooking: boolean;
  };
  status: 'published' | 'draft' | 'unavailable' | 'rented';
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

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
  status: "pending" | "approved" | "confirmed" | "rejected" | "cancelled" | "completed";
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
  updatedAt: string;
}

// Helper pour les requêtes API
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('renthub_user');
    const user = token ? JSON.parse(token) : null;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(user?.token && { Authorization: `Bearer ${user.token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Backend response types
  private mapAuthResponse(resp: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'locataire' | 'loueur';
    phoneNumber?: string;
    avatar?: string;
    isAdmin?: boolean;
    rating?: number;
    reviewCount?: number;
    verified?: boolean;
    memberSince?: string;
    responseTime?: string;
    createdAt?: string;
    updatedAt?: string;
    token: string;
  }) {
    const user: User = {
      _id: resp._id,
      firstName: resp.firstName,
      lastName: resp.lastName,
      email: resp.email,
      role: resp.role,
      phoneNumber: resp.phoneNumber,
      avatar: resp.avatar,
      isAdmin: !!resp.isAdmin,
      rating: resp.rating ?? 0,
      reviewCount: resp.reviewCount ?? 0,
      verified: resp.verified ?? false,
      memberSince: resp.memberSince ?? '',
      responseTime: resp.responseTime ?? '',
      createdAt: resp.createdAt ?? '',
      updatedAt: resp.updatedAt ?? '',
    };
    return { user, token: resp.token };
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const resp = await this.request<{
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: 'admin' | 'locataire' | 'loueur';
      phoneNumber?: string;
      avatar?: string;
      isAdmin?: boolean;
      rating?: number;
      reviewCount?: number;
      verified?: boolean;
      memberSince?: string;
      responseTime?: string;
      createdAt?: string;
      updatedAt?: string;
      token: string;
    }>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return this.mapAuthResponse(resp);
  }

  async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    role?: 'admin' | 'locataire' | 'loueur';
  }) {
    const resp = await this.request<{
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: 'admin' | 'locataire' | 'loueur';
      phoneNumber?: string;
      avatar?: string;
      isAdmin?: boolean;
      rating?: number;
      reviewCount?: number;
      verified?: boolean;
      memberSince?: string;
      responseTime?: string;
      createdAt?: string;
      updatedAt?: string;
      token: string;
    }>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return this.mapAuthResponse(resp);
  }

  // Listings endpoints
  async getListings(params?: {
    status?: string;
    category?: string;
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<Listing[]> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    const endpoint = `/listings${query ? `?${query}` : ''}`;
    
    return this.request<Listing[]>(endpoint);
  }

  async getListingById(id: string): Promise<Listing> {
    return this.request<Listing>(`/listings/${id}`);
  }

  async createListing(listingData: Partial<Listing>): Promise<Listing> {
    return this.request<Listing>('/listings', {
      method: 'POST',
      body: JSON.stringify(listingData),
    });
  }

  async updateListing(id: string, listingData: Partial<Listing>): Promise<Listing> {
    return this.request<Listing>(`/listings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(listingData),
    });
  }

  async deleteListing(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/listings/${id}`, {
      method: 'DELETE',
    });
  }

  async updateListingStatus(id: string, status: string): Promise<Listing> {
    return this.request<Listing>(`/listings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Reservations endpoints
  async getReservations(params?: {
    status?: string;
    listingId?: string;
    renterId?: string;
    ownerId?: string;
  }): Promise<Reservation[]> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    const endpoint = `/reservations${query ? `?${query}` : ''}`;
    
    return this.request<Reservation[]>(endpoint);
  }

  async createReservation(reservationData: Partial<Reservation>): Promise<Reservation> {
    return this.request<Reservation>('/reservations', {
      method: 'POST',
      body: JSON.stringify(reservationData),
    });
  }

  async updateReservation(id: string, reservationData: Partial<Reservation>): Promise<Reservation> {
    return this.request<Reservation>(`/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reservationData),
    });
  }

  // Users endpoints
  async getUsers(params?: {
    role?: string;
    page?: number;
    limit?: number;
  }): Promise<User[]> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    const endpoint = `/users${query ? `?${query}` : ''}`;
    
    return this.request<User[]>(endpoint);
  }

  async getUserById(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async toggleFavorite(listingId: string): Promise<{ favorites: string[], isFavorite: boolean }> {
    console.log('=== API TOGGLE FAVORITE ===');
    console.log('API: Toggling favorite for listing:', listingId);
    
    try {
      const response = await this.request<{ favorites: string[], isFavorite: boolean }>('/users/favorites', {
        method: 'POST',
        body: JSON.stringify({ listingId }),
      });
      console.log('API: Toggle favorite response:', response);
      return response;
    } catch (error) {
      console.error('API: Toggle favorite error:', error);
      throw error;
    }
  }

  async getFavorites(): Promise<Listing[]> {
    return this.request<Listing[]>('/users/favorites');
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;
