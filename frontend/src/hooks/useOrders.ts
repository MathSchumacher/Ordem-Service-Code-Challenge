import { useState, useEffect, useCallback } from 'react';
import { Order, OrderStats, DailyStats, PaginatedResponse } from '../types';
import { ordersApi, statsApi } from '../services/api';

export const useOrders = (initialFilters?: {
  page?: number;
  limit?: number;
  state?: string;
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState(initialFilters || {});

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response: PaginatedResponse<Order> = await ordersApi.getAll({
        page: filters.page || pagination.page,
        limit: filters.limit || pagination.limit,
        state: filters.state
      });
      setOrders(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError('Failed to fetch orders');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const refetch = () => fetchOrders();

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return {
    orders,
    pagination,
    isLoading,
    error,
    refetch,
    filters,
    updateFilters
  };
};

export const useStats = () => {
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [statsData, dailyData, recentData] = await Promise.all([
        statsApi.getStats(),
        statsApi.getStatsByPeriod(7),
        statsApi.getRecentActivity(5)
      ]);
      setStats(statsData);
      setDailyStats(dailyData);
      setRecentOrders(recentData);
    } catch (err) {
      setError('Failed to fetch statistics');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    dailyStats,
    recentOrders,
    isLoading,
    error,
    refetch: fetchStats
  };
};

export const useOrder = (id: string) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [history, setHistory] = useState<import('../types').OrderHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      setError(null);
      const data = await ordersApi.getById(id);
      setOrder(data.order);
      setHistory(data.history);
    } catch (err) {
      setError('Failed to fetch order');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  return {
    order,
    history,
    isLoading,
    error,
    refetch: fetchOrder
  };
};
