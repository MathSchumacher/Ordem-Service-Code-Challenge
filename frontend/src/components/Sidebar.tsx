
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiHome,
  FiPackage,
  FiPlusCircle,
  FiMenu, 
  FiLogOut, 
  FiChevronLeft, 
  FiChevronRight,
  FiUser
} from 'react-icons/fi';
import './Sidebar.css';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const menuItems = [
  { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { path: '/orders', icon: FiPackage, label: 'Orders' },
  { path: '/orders/new', icon: FiPlusCircle, label: 'New Order' },
  { path: '/profile', icon: FiUser, label: 'Profile' }
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const { logout, user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
      if (window.innerWidth <= 1024) {
        setIsCollapsed(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`sidebar-overlay ${isOpen && isMobile ? 'visible' : ''}`} 
        onClick={onToggle} 
      />

      {/* Mobile Toggle Button */}
      {isMobile && (
        <button 
          className="sidebar-toggle" 
          style={{ 
            display: 'flex', 
            position: 'fixed', 
            top: '1rem', 
            left: '1rem' 
          }} 
          onClick={onToggle}
        >
          <FiMenu size={24} />
        </button>
      )}

      <aside 
        className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isOpen ? 'open' : ''}`}
      >
        {/* Desktop Collapse Toggle */}
        {!isMobile && (
          <button className="sidebar-toggle" onClick={toggleCollapse}>
            {isCollapsed ? <FiChevronRight size={14} /> : <FiChevronLeft size={14} />}
          </button>
        )}

        <div className="sidebar-header">
          <Link to="/dashboard" className="sidebar-logo">
            <div className="logo-container">
              <img src="/logo.png" alt="OrdemService Logo" className="logo-image" />
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                title={isCollapsed ? item.label : ''}
                onClick={() => isMobile && onToggle()}
              >
                <item.icon size={20} className="nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Link to="/profile" className="user-info" style={{ textDecoration: 'none' }}>
            <div className="user-avatar">
              {user?.name?.[0] || user?.email?.[0] || 'U'}
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name || 'User'}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </Link>
          <button className="logout-btn" onClick={logout} title={isCollapsed ? 'Logout' : ''}>
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
