import axios from 'axios';
import { 
  AuthResponse, 
  ApiResponse, 
  Order, 
  OrderInput, 
  OrderStats, 
  DailyStats,
  PaginatedResponse,
  OrderHistory
} from '../types';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: async (email: string, password: string, name?: string): Promise<AuthResponse> => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', { 
      email, 
      password, 
      name 
    });
    return data.data!;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', { 
      email, 
      password 
    });
    return data.data!;
  },

  getProfile: async () => {
    const { data } = await api.get<ApiResponse>('/auth/profile');
    return data.data;
  }
};

// Orders API
export const ordersApi = {
  create: async (orderData: OrderInput): Promise<Order> => {
    const { data } = await api.post<ApiResponse<Order>>('/orders', orderData);
    return data.data!;
  },

  getAll: async (params?: {
    page?: number;
    limit?: number;
    state?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<PaginatedResponse<Order>> => {
    const { data } = await api.get<PaginatedResponse<Order>>('/orders', { params });
    return data;
  },

  getById: async (id: string): Promise<{ order: Order; history: OrderHistory[] }> => {
    const { data } = await api.get<ApiResponse<{ order: Order; history: OrderHistory[] }>>(`/orders/${id}`);
    return data.data!;
  },

  advance: async (id: string, reason?: string): Promise<Order> => {
    const { data } = await api.patch<ApiResponse<Order>>(`/orders/${id}/advance`, { reason });
    return data.data!;
  },

  delete: async (id: string): Promise<Order> => {
    const { data } = await api.delete<ApiResponse<Order>>(`/orders/${id}`);
    return data.data!;
  },

  updateServiceStatus: async (
    orderId: string, 
    serviceIndex: number, 
    status: 'PENDING' | 'DONE'
  ): Promise<Order> => {
    const { data } = await api.patch<ApiResponse<Order>>(
      `/orders/${orderId}/services/${serviceIndex}`,
      { status }
    );
    return data.data!;
  },

  update: async (id: string, orderData: Partial<OrderInput>): Promise<Order> => {
    const { data } = await api.patch<ApiResponse<Order>>(`/orders/${id}`, orderData);
    return data.data!;
  }
};

// Stats API
export const statsApi = {
  getStats: async (): Promise<OrderStats> => {
    const { data } = await api.get<ApiResponse<OrderStats>>('/stats');
    return data.data!;
  },

  getRecentActivity: async (limit = 10) => {
    const { data } = await api.get<ApiResponse<Order[]>>('/stats/recent', { 
      params: { limit } 
    });
    return data.data!;
  },

  getStatsByPeriod: async (days = 7): Promise<DailyStats[]> => {
    const { data } = await api.get<ApiResponse<DailyStats[]>>('/stats/period', { 
      params: { days } 
    });
    return data.data!;
  }
};

export default api;
