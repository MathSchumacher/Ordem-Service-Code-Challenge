import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2, FiArrowRight, FiArrowLeft, FiCheck } from 'react-icons/fi';
import { ordersApi } from '../services/api';
import toast from 'react-hot-toast';
import './CreateOrder.css';

interface ServiceInput {
  name: string;
  value: number;
}

const CreateOrder: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    lab: '',
    patient: '',
    customer: ''
  });
  
  const [services, setServices] = useState<ServiceInput[]>([
    { name: '', value: 0 }
  ]);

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

  const validateStep1 = () => {
    return formData.lab.trim() && formData.patient.trim() && formData.customer.trim();
  };



  const handleSubmit = async () => {
    // Validation checks with specific error messages
    const hasEmptyNames = services.some(s => !s.name.trim());
    if (hasEmptyNames) {
      toast.error('Please enter a name for all services');
      return;
    }

    if (totalValue <= 0) {
      toast.error('Total order value must be greater than zero');
      return;
    }

    setIsSubmitting(true);
    try {
      await ordersApi.create({
        ...formData,
        services
      });
      toast.success('Order created successfully!');
      navigate('/orders');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to create order');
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

  return (
    <div className="create-order-page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title">Create New Order</h1>
        <p className="page-subtitle">Fill in the order details</p>
      </motion.div>

      {/* Progress Steps */}
      <motion.div
        className="progress-steps"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className={`progress-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
          <div className="step-number">
            {step > 1 ? <FiCheck size={16} /> : 1}
          </div>
          <span>Order Info</span>
        </div>
        <div className="step-line" />
        <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <span>Services</span>
        </div>
      </motion.div>

      {/* Form Container */}
      <motion.div
        className="form-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              className="form-step"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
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
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              className="form-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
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
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Actions */}
        <div className="form-actions">
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              <FiArrowLeft size={18} />
              Back
            </button>
          )}
          
          {step === 1 && (
            <button
              className="btn btn-primary"
              onClick={() => setStep(2)}
              disabled={!validateStep1()}
            >
              Continue
              <FiArrowRight size={18} />
            </button>
          )}

          {step === 2 && (
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="loading-spinner" />
              ) : (
                <>
                  Create Order
                  <FiCheck size={18} />
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default CreateOrder;
