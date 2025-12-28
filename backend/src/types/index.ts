import { Document, Types } from 'mongoose';

// ==================== User Types ====================
export interface IUser {
  email: string;
  password: string;
  name?: string;
  resetPasswordCode?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserInput {
  email: string;
  password: string;
  name?: string;
}

// ==================== Order Types ====================
export enum OrderState {
  CREATED = 'CREATED',
  ANALYSIS = 'ANALYSIS',
  COMPLETED = 'COMPLETED'
}

export enum OrderStatus {
  ACTIVE = 'ACTIVE',
  DELETED = 'DELETED'
}

export enum ServiceStatus {
  PENDING = 'PENDING',
  DONE = 'DONE'
}

export interface IService {
  name: string;
  value: number;
  status: ServiceStatus;
}

export interface IOrder {
  lab: string;
  patient: string;
  customer: string;
  state: OrderState;
  status: OrderStatus;
  services: IService[];
  user: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderDocument extends IOrder, Document {
  _id: Types.ObjectId;
  totalValue: number;
}

export interface IOrderInput {
  lab: string;
  patient: string;
  customer: string;
  services: Omit<IService, 'status'>[];
}

// ==================== Order History Types ====================
export interface IOrderHistory {
  order: Types.ObjectId;
  previousState: OrderState;
  newState: OrderState;
  changedBy: Types.ObjectId;
  changedAt: Date;
  reason?: string;
}

export interface IOrderHistoryDocument extends IOrderHistory, Document {
  _id: Types.ObjectId;
}

// ==================== API Response Types ====================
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

// ==================== Auth Types ====================
export interface AuthPayload {
  userId: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

// ==================== Stats Types ====================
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
