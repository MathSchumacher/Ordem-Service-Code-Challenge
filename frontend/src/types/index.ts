// User types
export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Order types
export type OrderState = 'CREATED' | 'ANALYSIS' | 'COMPLETED';
export type OrderStatus = 'ACTIVE' | 'DELETED';
export type ServiceStatus = 'PENDING' | 'DONE';

export interface Service {
  name: string;
  value: number;
  status: ServiceStatus;
}

export interface Order {
  _id: string;
  lab: string;
  patient: string;
  customer: string;
  state: OrderState;
  status: OrderStatus;
  services: Service[];
  totalValue: number;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderHistory {
  _id: string;
  order: string;
  previousState: OrderState;
  newState: OrderState;
  changedBy: {
    _id: string;
    email: string;
    name?: string;
  };
  changedAt: string;
  reason?: string;
}

export interface OrderInput {
  lab: string;
  patient: string;
  customer: string;
  services: Omit<Service, 'status'>[];
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Stats types
export interface OrderStats {
  total: number;
  byState: {
    created: number;
    analysis: number;
    completed: number;
  };
  totalRevenue: number;
  averageOrderValue: number;
  completionRate: number;
}

export interface DailyStats {
  date: string;
  count: number;
  revenue: number;
}

// UI State types
export interface FilterState {
  state?: OrderState;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}
