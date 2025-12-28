import React from 'react';
import { motion } from 'framer-motion';
import { IconType } from 'react-icons';
import './StatCard.css';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: IconType;
  trend?: number;
  color?: 'cyan' | 'purple' | 'green' | 'yellow' | 'pink';
  delay?: number;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  color = 'cyan',
  delay = 0
}) => {
  return (
    <motion.div
      className={`stat-card stat-card-${color}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="stat-icon">
        <Icon size={24} />
      </div>
      <div className="stat-content">
        <span className="stat-title">{title}</span>
        <span className="stat-value">{value}</span>
        {trend !== undefined && (
          <span className={`stat-trend ${trend >= 0 ? 'trend-up' : 'trend-down'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="stat-glow" />
    </motion.div>
  );
};

export default StatCard;
