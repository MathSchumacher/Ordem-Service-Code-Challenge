import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiTrash2, FiEye, FiEdit2 } from 'react-icons/fi';
import { Order } from '../types';
import './OrderCard.css';

interface OrderCardProps {
  order: Order;
  onDelete?: (id: string) => void;
  onAdvance?: (id: string) => void;
  delay?: number;
}

const stateColors = {
  CREATED: 'created',
  ANALYSIS: 'analysis',
  COMPLETED: 'completed'
};

const stateLabels = {
  CREATED: 'Created',
  ANALYSIS: 'In Analysis',
  COMPLETED: 'Completed'
};

const OrderCard: React.FC<OrderCardProps> = ({ order, onDelete, onAdvance, delay = 0 }) => {
  const canAdvance = order.state !== 'COMPLETED' && order.status === 'ACTIVE';
  const servicesCount = order.services?.length || 0;
  const doneServices = order.services?.filter(s => s.status === 'DONE').length || 0;
  const progress = servicesCount > 0 ? (doneServices / servicesCount) * 100 : 0;
  
  // Compute totalValue client-side if not provided
  const totalValue = order.totalValue ?? 
    (order.services?.reduce((sum, s) => sum + (s.value || 0), 0) || 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <motion.div
      className="order-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ y: -4 }}
    >
      <div className="order-header">
        <span className={`badge badge-${stateColors[order.state]}`}>
          {stateLabels[order.state]}
        </span>
        <span className="order-date">{formatDate(order.createdAt)}</span>
      </div>

      <div className="order-body">
        <h3 className="order-patient">{order.patient}</h3>
        <p className="order-lab">{order.lab}</p>
        <p className="order-customer">{order.customer}</p>
      </div>

      <div className="order-services">
        <div className="services-info">
          <span>{doneServices}/{servicesCount} services</span>
          <span className="order-value">{formatCurrency(totalValue)}</span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ delay: delay + 0.2, duration: 0.5 }}
          />
        </div>
      </div>

      <div className="order-actions">
        {order.state === 'CREATED' && (
          <Link to={`/orders/${order._id}/edit`} className="btn btn-secondary btn-sm">
            <FiEdit2 size={16} />
            Edit
          </Link>
        )}
        <Link to={`/orders/${order._id}`} className="btn btn-ghost btn-sm">
          <FiEye size={16} />
          View
        </Link>
        {canAdvance && onAdvance && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onAdvance(order._id)}
          >
            Advance
            <FiChevronRight size={16} />
          </button>
        )}
        {order.status === 'ACTIVE' && onDelete && (
          <button
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(order._id)}
          >
            <FiTrash2 size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default OrderCard;
