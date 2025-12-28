import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { FiPlus, FiTrash2, FiArrowLeft, FiSave } from 'react-icons/fi';
import { ordersApi } from '../services/api';
import { Order } from '../types';
import toast from 'react-hot-toast';
import './CreateOrder.css';

interface ServiceInput {
  name: string;
  value: number;
  status?: string;
}

const EditOrder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  
  const [formData, setFormData] = useState({
    lab: '',
    patient: '',
    customer: ''
  });
  
  const [services, setServices] = useState<ServiceInput[]>([]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      try {
        const data = await ordersApi.getById(id);
        setOrder(data.order);
        setFormData({
          lab: data.order.lab,
          patient: data.order.patient,
          customer: data.order.customer
        });
        setServices(data.order.services.map(s => ({
          name: s.name,
          value: s.value,
          status: s.status
        })));
      } catch {
        toast.error('Order not found');
        navigate('/orders');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [id, navigate]);

  const totalValue = services.reduce((sum, s) => sum + (s.value || 0), 0);

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceChange = (index: number, field: keyof ServiceInput, value: string | number) => {
    setServices(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addService = () => {
    setServices(prev => [...prev, { name: '', value: 0 }]);
  };

  const removeService = (index: number) => {
    if (services.length === 1) return;
    setServices(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!formData.lab.trim() || !formData.patient.trim() || !formData.customer.trim()) {
      return false;
    }
    return services.every(s => s.name.trim()) && totalValue > 0;
  };

  const handleSubmit = async () => {
    if (!id || !validateForm()) {
      toast.error('Please fill all required fields and ensure total value is greater than zero');
      return;
    }

    setIsSubmitting(true);
    try {
      await ordersApi.update(id, {
        ...formData,
        services
      });
      toast.success('Order updated successfully!');
      navigate(`/orders/${id}`);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to update order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="create-order-page">
        <div className="dashboard-loading">
          <div className="loading-spinner large" />
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  // Only allow editing CREATED orders
  if (order.state !== 'CREATED') {
    return (
      <div className="create-order-page">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="page-title">Cannot Edit Order</h1>
          <p className="page-subtitle">
            Only orders in CREATED state can be edited. This order is in {order.state} state.
          </p>
        </motion.div>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          <FiArrowLeft size={18} />
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="create-order-page">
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
        <div>
          <h1 className="page-title">Edit Order</h1>
          <p className="page-subtitle">Update order details</p>
        </div>
      </motion.div>

      <motion.div
        className="form-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="form-grid">
          <div className="input-group">
            <label className="input-label">Lab Name</label>
            <input
              type="text"
              className="input"
              placeholder="Enter lab name"
              value={formData.lab}
              onChange={(e) => handleFormChange('lab', e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Patient Name</label>
            <input
              type="text"
              className="input"
              placeholder="Enter patient name"
              value={formData.patient}
              onChange={(e) => handleFormChange('patient', e.target.value)}
            />
          </div>

          <div className="input-group full-width">
            <label className="input-label">Customer</label>
            <input
              type="text"
              className="input"
              placeholder="Enter customer/company name"
              value={formData.customer}
              onChange={(e) => handleFormChange('customer', e.target.value)}
            />
          </div>
        </div>

        <h3 style={{ marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-md)' }}>
          Services
        </h3>

        <div className="services-list">
          {services.map((service, index) => (
            <motion.div
              key={index}
              className="service-row"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="service-number">{index + 1}</div>
              <div className="input-group">
                <label className="input-label">Service Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Blood Test"
                  value={service.name}
                  onChange={(e) => handleServiceChange(index, 'name', e.target.value)}
                />
              </div>
              <div className="input-group service-value">
                <label className="input-label">Value (R$)</label>
                <input
                  type="number"
                  className="input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={service.value || ''}
                  onChange={(e) => handleServiceChange(index, 'value', parseFloat(e.target.value) || 0)}
                />
              </div>
              <button
                className="btn btn-ghost remove-btn"
                onClick={() => removeService(index)}
                disabled={services.length === 1}
              >
                <FiTrash2 size={18} />
              </button>
            </motion.div>
          ))}
        </div>

        <button className="btn btn-secondary add-service-btn" onClick={addService}>
          <FiPlus size={18} />
          Add Service
        </button>

        <div className="order-total">
          <span>Total Value:</span>
          <span className="total-value">{formatCurrency(totalValue)}</span>
        </div>

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting || !validateForm()}
          >
            {isSubmitting ? (
              <span className="loading-spinner" />
            ) : (
              <>
                <FiSave size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default EditOrder;
