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

export interface Review {
  _id: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  rating: number;
  title: string;
  comment: string;
  serviceType: 'location' | 'service' | 'plateforme' | 'autre';
  isApproved: boolean;
  status?: 'pending' | 'approved' | 'rejected' | 'reported' | 'verified';
  helpful: string[];
  reply?: {
    text: string;
    author: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    createdAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AdminMessage {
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

export interface Complaint {
  _id: string;
  reviewId: string;
  userId: string;
  adminId: string;
  type: 'contenu_inapproprie' | 'publicité' | 'spam' | 'autre_motif';
  title: string;
  message: string;
  reviewDetails: {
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
  status: 'pending' | 'read' | 'verified' | 'resolved';
  read: boolean;
  createdAt: string;
  updatedAt: string;
  admin?: {
    firstName: string;
    lastName: string;
  };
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
      
      // Si erreur 401 ou 403, déconnecter l'utilisateur
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('renthub_user');
        window.location.href = '/connexion';
        throw new Error('Session expirée, veuillez vous reconnecter');
      }
      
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

  // Reviews API
  async createReview(reviewData: {
    rating: number;
    title: string;
    comment: string;
    serviceType: string;
    // listing?: string; // Plus besoin du champ listing
  }): Promise<Review> {
    return this.request<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }

  async getReviews(params?: {
    page?: number;
    limit?: number;
    serviceType?: string;
    rating?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    status?: string; // Ajout du paramètre status
  }): Promise<{
    reviews: Review[];
    currentPage: number;
    totalPages: number;
    totalReviews: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    const url = queryString ? `/reviews?${queryString}` : '/reviews';
    
    return this.request<{
      reviews: Review[];
      currentPage: number;
      totalPages: number;
      totalReviews: number;
    }>(url);
  }

  async getAllReviewsForAdmin(params?: {
    page?: number;
    limit?: number;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{
    reviews: Review[];
    currentPage: number;
    totalPages: number;
    totalReviews: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    const url = queryString ? `/reviews/admin?${queryString}` : '/reviews/admin';
    
    return this.request<{
      reviews: Review[];
      currentPage: number;
      totalPages: number;
      totalReviews: number;
    }>(url);
  }

  async approveReview(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/reviews/${id}/approve`, {
      method: 'PUT',
    });
  }

  async rejectReview(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/reviews/${id}/reject`, {
      method: 'PUT',
    });
  }

  async deleteReview(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/reviews/${id}`, {
      method: 'DELETE',
    });
  }

  async updateReview(id: string, reviewData: {
    rating: number;
    title: string;
    comment: string;
    serviceType: string;
  }): Promise<Review> {
    return this.request<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reviewData),
    });
  }

  async markReviewHelpful(id: string): Promise<{ helpful: number; isHelpful: boolean }> {
    return this.request<{ helpful: number; isHelpful: boolean }>(`/reviews/${id}/helpful`, {
      method: 'POST',
    });
  }

  async replyToReview(id: string, text: string): Promise<Review> {
    return this.request<Review>(`/reviews/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  async getAdminMessages(): Promise<{ messages: AdminMessage[] }> {
    return this.request<{ messages: AdminMessage[] }>('/admin/messages');
  }

  async markMessageAsRead(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/admin/messages/${id}/read`, {
      method: 'PUT',
    });
  }

  async createComplaint(data: {
    reviewId: string;
    type: 'contenu_inapproprie' | 'publicité' | 'spam' | 'autre_motif';
    title: string;
    message: string;
  }): Promise<{ message: string; complaint: Complaint }> {
    return this.request<{ message: string; complaint: Complaint }>('/complaints', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserComplaints(): Promise<{ complaints: Complaint[] }> {
    return this.request<{ complaints: Complaint[] }>('/complaints/user');
  }

  async markComplaintAsRead(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/complaints/${id}/read`, {
      method: 'PUT',
    });
  }

  async markComplaintAsVerified(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/complaints/${id}/verified`, {
      method: 'PUT',
    });
  }

  async markComplaintAsResolved(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/complaints/${id}/resolved`, {
      method: 'PUT',
    });
  }

  async getComplaintStats(): Promise<{
    total: number;
    unread: number;
    read: number;
    verified: number;
    pending: number;
    resolved: number;
  }> {
    return this.request<{
      total: number;
      unread: number;
      read: number;
      verified: number;
      pending: number;
      resolved: number;
    }>('/complaints/stats');
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;
