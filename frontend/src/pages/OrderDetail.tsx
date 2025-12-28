import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiChevronRight, FiTrash2, FiCheck, FiEdit2 } from 'react-icons/fi';
import StateTimeline from '../components/StateTimeline';
import { useOrder } from '../hooks/useOrders';
import { ordersApi } from '../services/api';
import toast from 'react-hot-toast';
import './OrderDetail.css';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { order, history, isLoading, refetch } = useOrder(id || '');

  const handleAdvance = async () => {
    if (!order) return;
    
    let reason = '';
    // If moving to COMPLETED or currently in ANALYSIS, ask for notes
    if (order.state === 'ANALYSIS' || order.state === 'CREATED') {
      const input = window.prompt(
        order.state === 'CREATED' 
          ? 'Enter notes for moving to Analysis (optional):' 
          : 'Enter validation notes for Completion (optional):'
      );
      if (input === null) return; // User cancelled
      reason = input;
    }

    try {
      await ordersApi.advance(order._id, reason);
      toast.success('Order advanced successfully!');
      refetch();
    } catch {
      toast.error('Failed to advance order');
    }
  };

  const handleDelete = async () => {
    if (!order) return;
    if (!confirm('Are you sure you want to delete this order?')) return;
    
    try {
      await ordersApi.delete(order._id);
      toast.success('Order deleted successfully!');
      navigate('/orders');
    } catch {
      toast.error('Failed to delete order');
    }
  };

  const handleServiceToggle = async (index: number) => {
    if (!order) return;
    const service = order.services[index];
    const newStatus = service.status === 'PENDING' ? 'DONE' : 'PENDING';
    
    try {
      await ordersApi.updateServiceStatus(order._id, index, newStatus);
      toast.success('Service updated!');
      refetch();
    } catch {
      toast.error('Failed to update service');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="order-detail-loading">
        <div className="loading-spinner large" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-not-found">
        <h2>Order not found</h2>
        <Link to="/orders" className="btn btn-primary">
          Back to Orders
        </Link>
      </div>
    );
  }

  const canAdvance = order.state !== 'COMPLETED' && order.status === 'ACTIVE';

  return (
    <div className="order-detail-page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="header-back">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            <FiArrowLeft size={18} />
            Back
          </button>
        </div>
        <div className="header-actions">
          {canAdvance && (
            <button className="btn btn-primary" onClick={handleAdvance}>
              Advance State
              <FiChevronRight size={18} />
            </button>
          )}
          {order.status === 'ACTIVE' && order.state === 'CREATED' && (
            <Link to={`/orders/${order._id}/edit`} className="btn btn-secondary">
              <FiEdit2 size={18} />
              Edit
            </Link>
          )}
          {order.status === 'ACTIVE' && (
            <button className="btn btn-danger" onClick={handleDelete}>
              <FiTrash2 size={18} />
              Delete
            </button>
          )}
        </div>
      </motion.div>

      {/* Order State Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <StateTimeline currentState={order.state} history={history} />
      </motion.div>

      {/* Order Details Grid */}
      <div className="detail-grid">
        <motion.div
          className="detail-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="card-title">Order Information</h2>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Patient</span>
              <span className="info-value">{order.patient}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Lab</span>
              <span className="info-value">{order.lab}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Customer</span>
              <span className="info-value">{order.customer}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Created</span>
              <span className="info-value">{formatDate(order.createdAt)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total Value</span>
              <span className="info-value total">{formatCurrency(order.totalValue)}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="detail-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="card-title">Services</h2>
          <div className="services-list">
            {order.services.map((service, index) => (
              <div
                key={index}
                className={`service-item ${service.status === 'DONE' ? 'done' : ''}`}
                onClick={() => handleServiceToggle(index)}
              >
                <div className="service-check">
                  {service.status === 'DONE' ? (
                    <FiCheck size={16} />
                  ) : (
                    <div className="check-empty" />
                  )}
                </div>
                <span className="service-name">{service.name}</span>
                <span className="service-value">{formatCurrency(service.value)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Order History */}
      {history.length > 0 && (
        <motion.div
          className="detail-card history-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="card-title">State History</h2>
          <div className="history-list">
            {history.map((item, index) => (
              <div key={index} className="history-item">
                <div className="history-dot" />
                <div className="history-content">
                  <span className="history-transition">
                    {item.previousState} → {item.newState}
                  </span>
                  <span className="history-date">
                    {formatDate(item.changedAt)}
                  </span>
                  {item.reason && (
                    <span className="history-reason">{item.reason}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default OrderDetail;
