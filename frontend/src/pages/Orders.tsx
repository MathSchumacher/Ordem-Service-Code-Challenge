import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiPlus, FiFilter, FiRefreshCw } from 'react-icons/fi';
import OrderCard from '../components/OrderCard';
import { useOrders } from '../hooks/useOrders';
import { ordersApi } from '../services/api';
import { OrderState } from '../types';
import toast from 'react-hot-toast';
import './Orders.css';

const Orders: React.FC = () => {
  const { orders, pagination, isLoading, refetch, filters, updateFilters } = useOrders();
  const [selectedState, setSelectedState] = useState<OrderState | ''>('');

  const handleStateFilter = (state: OrderState | '') => {
    setSelectedState(state);
    updateFilters({ state: state || undefined, page: 1 });
  };

  const handleAdvance = async (id: string) => {
    try {
      await ordersApi.advance(id);
      toast.success('Order advanced successfully!');
      refetch();
    } catch {
      toast.error('Failed to advance order');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    
    try {
      await ordersApi.delete(id);
      toast.success('Order deleted successfully!');
      refetch();
    } catch {
      toast.error('Failed to delete order');
    }
  };

  const handlePageChange = (page: number) => {
    updateFilters({ page });
  };

  return (
    <div className="orders-page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Manage and track your orders</p>
        </div>
        <Link to="/orders/new" className="btn btn-primary">
          <FiPlus size={18} />
          New Order
        </Link>
      </motion.div>

      {/* Filters */}
      <motion.div
        className="orders-filters"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="filter-group">
          <FiFilter size={18} className="filter-icon" />
          <span className="filter-label">Filter by state:</span>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${selectedState === '' ? 'active' : ''}`}
              onClick={() => handleStateFilter('')}
            >
              All
            </button>
            <button
              className={`filter-btn ${selectedState === 'CREATED' ? 'active' : ''}`}
              onClick={() => handleStateFilter('CREATED')}
            >
              Created
            </button>
            <button
              className={`filter-btn ${selectedState === 'ANALYSIS' ? 'active' : ''}`}
              onClick={() => handleStateFilter('ANALYSIS')}
            >
              Analysis
            </button>
            <button
              className={`filter-btn ${selectedState === 'COMPLETED' ? 'active' : ''}`}
              onClick={() => handleStateFilter('COMPLETED')}
            >
              Completed
            </button>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={refetch}>
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </motion.div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="orders-loading">
          <div className="loading-spinner large" />
        </div>
      ) : orders.length === 0 ? (
        <motion.div
          className="orders-empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="empty-icon">📦</div>
          <h3>No orders found</h3>
          <p>Create your first order to get started</p>
          <Link to="/orders/new" className="btn btn-primary">
            <FiPlus size={18} />
            Create Order
          </Link>
        </motion.div>
      ) : (
        <>
          <div className="orders-grid">
            {orders.map((order, index) => (
              <OrderCard
                key={order._id}
                order={order}
                onAdvance={handleAdvance}
                onDelete={handleDelete}
                delay={0.1 + index * 0.05}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <motion.div
              className="pagination"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <button
                className="btn btn-ghost btn-sm"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </button>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
};

export default Orders;
