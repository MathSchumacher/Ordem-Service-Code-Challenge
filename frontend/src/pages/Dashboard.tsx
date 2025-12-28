import React from 'react';
import { motion } from 'framer-motion';
import { 
  FiPackage, 
  FiDollarSign, 
  FiCheckCircle, 
  FiClock,
  FiTrendingUp
} from 'react-icons/fi';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatCard from '../components/StatCard';
import OrderCard from '../components/OrderCard';
import { useStats } from '../hooks/useOrders';
import { ordersApi } from '../services/api';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { stats, dailyStats, recentOrders, isLoading, refetch } = useStats();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value);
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

  const pieData = stats ? [
    { name: 'Created', value: stats.byState.created, color: '#3b82f6' },
    { name: 'Analysis', value: stats.byState.analysis, color: '#f59e0b' },
    { name: 'Completed', value: stats.byState.completed, color: '#10b981' }
  ] : [];

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner large" />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of your order management</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Orders"
          value={stats?.total || 0}
          icon={FiPackage}
          color="cyan"
          delay={0}
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue || 0)}
          icon={FiDollarSign}
          color="green"
          delay={0.1}
        />
        <StatCard
          title="Completion Rate"
          value={`${stats?.completionRate || 0}%`}
          icon={FiCheckCircle}
          color="purple"
          delay={0.2}
        />
        <StatCard
          title="Avg. Order Value"
          value={formatCurrency(stats?.averageOrderValue || 0)}
          icon={FiTrendingUp}
          color="pink"
          delay={0.3}
        />
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="chart-title">Orders Trend</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={dailyStats}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis 
                  dataKey="date" 
                  stroke="#71717a"
                  tickFormatter={(date) => new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                />
                <YAxis stroke="#71717a" />
                <Tooltip 
                  contentStyle={{ 
                    background: '#1a1a25', 
                    border: '1px solid #333',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#06b6d4" 
                  fillOpacity={1} 
                  fill="url(#colorCount)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="chart-title">Orders by State</h2>
          <div className="chart-container pie-container">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: '#1a1a25', 
                    border: '1px solid #333',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {pieData.map((entry) => (
                <div key={entry.name} className="legend-item">
                  <span className="legend-dot" style={{ background: entry.color }} />
                  <span>{entry.name}</span>
                  <span className="legend-value">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div
        className="recent-orders"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="section-header">
          <h2 className="section-title">
            <FiClock size={20} />
            Recent Orders
          </h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="empty-state">
            <FiPackage size={48} />
            <h3>No orders yet</h3>
            <p>Create your first order to get started</p>
          </div>
        ) : (
          <div className="recent-orders-grid">
            {recentOrders.map((order, index) => (
              <OrderCard
                key={order._id}
                order={order}
                onAdvance={handleAdvance}
                delay={0.7 + index * 0.1}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
