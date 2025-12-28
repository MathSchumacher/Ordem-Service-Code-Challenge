
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiLock, FiSave, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Profile.css';

// Quick inline API extension or we can update api.ts
const authApi = {
  updateProfile: (data: { name: string; email: string }) => api.patch('/auth/profile', data),
  requestPasswordReset: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
};

const Profile: React.FC = () => {
  const { user } = useAuth();
  // Actually, updating profile usually requires refreshing user context.
  // For now we will rely on a page refresh or assumes user data updates.

  const [activeTab, setActiveTab] = useState<'details' | 'security'>('details');
  const [isEditing, setIsEditing] = useState(false);
  
  // Profile Form
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  // Password Reset Form
  const [resetStep, setResetStep] = useState(0); // 0: Request, 1: Verify Code & New Pass
  const [resetEmail, setResetEmail] = useState(user?.email || '');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleUpdateProfile = async () => {
    try {
      const response = await authApi.updateProfile(profileData);
      toast.success('Profile updated successfully');
      setIsEditing(false);
      // Ideally update global user state here. 
      // For this challenge, we'll prompt a refresh or logout/login loop effectively.
      // But typically we should have a 'refreshProfile' method in AuthContext.
      window.location.reload(); 
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to update profile');
    }
  };

  const handleRequestReset = async () => {
    if (!resetEmail) {
      toast.error('Please enter your email');
      return;
    }
    try {
      await authApi.requestPasswordReset(resetEmail);
      toast.success(`Verification code sent!`);
      // Update instruction for user
      toast('Check mock_email_inbox.txt in backend folder', { icon: '📂', duration: 5000 });
      setResetStep(1);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to request reset');
    }
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      await authApi.resetPassword({
        email: resetEmail,
        code: resetCode,
        newPassword
      });
      toast.success('Password changed successfully!');
      setResetStep(0);
      setNewPassword('');
      setConfirmPassword('');
      setResetCode('');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to reset password');
    }
  };

  return (
    <div className="page page-profile">
      <div className="container">
        <motion.div 
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="page-title">Profile & Security</h1>
          <p className="page-subtitle">Manage your account settings and preferences</p>
        </motion.div>

        <div className="profile-grid">
          {/* Sidebar Area - Reuse similar aesthetics manually or just tabs */}
          <motion.div 
            className="profile-tabs glass-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="profile-user-summary">
              <div className="profile-avatar-large">
                {user?.name?.[0] || 'U'}
              </div>
              <h3>{user?.name || 'User'}</h3>
              <p>{user?.email}</p>
            </div>

            <div className="tabs-list">
              <button 
                className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                <FiUser /> Personal Details
              </button>
              <button 
                className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
                onClick={() => setActiveTab('security')}
              >
                <FiLock /> Security & Password
              </button>
            </div>
          </motion.div>

          {/* Content Area */}
          <div className="profile-content">
            <AnimatePresence mode="wait">
              {activeTab === 'details' && (
                <motion.div 
                  key="details"
                  className="glass-card content-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div className="card-header-row">
                    <h2>Personal Details</h2>
                    {!isEditing ? (
                      <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(true)}>
                        Edit Profile
                      </button>
                    ) : (
                      <div className="action-buttons">
                        <button className="btn btn-ghost btn-danger btn-sm" onClick={() => setIsEditing(false)}>
                          Cancel
                        </button>
                        <button className="btn btn-primary btn-sm" onClick={handleUpdateProfile}>
                          <FiSave /> Save
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="form-group-list">
                    <div className="input-group">
                      <label>Full Name</label>
                      <input 
                        type="text" 
                        className="input" 
                        value={profileData.name} 
                        onChange={e => setProfileData({...profileData, name: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>
                    
                    <div className="input-group">
                      <label>Email Address</label>
                      <input 
                        type="email" 
                        className="input" 
                        value={profileData.email} 
                        onChange={e => setProfileData({...profileData, email: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div 
                  key="security"
                  className="glass-card content-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <h2>Change Password</h2>
                  <p className="text-secondary mb-4">
                    To change your password, we'll send a verification code to your email.
                  </p>

                  <div className="security-flow">
                    {resetStep === 0 ? (
                      <div className="step-request">
                        <div className="input-group">
                          <label>Confirm Email</label>
                          <input 
                            type="email" 
                            className="input"
                            value={resetEmail}
                            onChange={e => setResetEmail(e.target.value)}
                          />
                        </div>
                        <button className="btn btn-primary mt-4" onClick={handleRequestReset}>
                          Send Verification Code
                        </button>
                      </div>
                    ) : (
                      <div className="step-verify">
                        <div className="alert-box">
                          <FiAlertCircle />
                          <span>Code sent to backend console (dev mode)</span>
                        </div>
                        
                        <div className="input-group mt-4">
                          <label>Verification Code</label>
                          <input 
                            type="text" 
                            className="input"
                            placeholder="Enter 6-digit code"
                            value={resetCode}
                            onChange={e => setResetCode(e.target.value)}
                          />
                        </div>
                        
                        <div className="grid-2 mt-4 gap-4">
                          <div className="input-group">
                            <label>New Password</label>
                            <input 
                              type="password" 
                              className="input"
                              value={newPassword}
                              onChange={e => setNewPassword(e.target.value)}
                            />
                          </div>
                          <div className="input-group">
                            <label>Confirm Password</label>
                            <input 
                              type="password" 
                              className="input"
                              value={confirmPassword}
                              onChange={e => setConfirmPassword(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="form-actions mt-6">
                          <button className="btn btn-ghost" onClick={() => setResetStep(0)}>
                            Back
                          </button>
                          <button className="btn btn-primary" onClick={handleResetPassword}>
                            Change Password
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
