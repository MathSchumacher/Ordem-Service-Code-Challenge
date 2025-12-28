import { Response } from 'express';
import mongoose from 'mongoose';
import { Order } from '../models/index.js';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import { OrderState, OrderStatus } from '../types/index.js';

export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Get counts by state
    const [
      totalOrders,
      createdCount,
      analysisCount,
      completedCount,
      revenueData
    ] = await Promise.all([
      Order.countDocuments({ user: userObjectId, status: OrderStatus.ACTIVE }),
      Order.countDocuments({ user: userObjectId, status: OrderStatus.ACTIVE, state: OrderState.CREATED }),
      Order.countDocuments({ user: userObjectId, status: OrderStatus.ACTIVE, state: OrderState.ANALYSIS }),
      Order.countDocuments({ user: userObjectId, status: OrderStatus.ACTIVE, state: OrderState.COMPLETED }),
      Order.aggregate([
        { $match: { user: userObjectId, status: OrderStatus.ACTIVE } },
        { $unwind: '$services' },
        { 
          $group: {
            _id: null,
            totalRevenue: { $sum: '$services.value' },
            orderCount: { $sum: 1 }
          }
        }
      ])
    ]);

    const revenue = revenueData[0] || { totalRevenue: 0, orderCount: 0 };
    const completionRate = totalOrders > 0 
      ? Math.round((completedCount / totalOrders) * 100) 
      : 0;

    res.json({
      success: true,
      data: {
        total: totalOrders,
        byState: {
          created: createdCount,
          analysis: analysisCount,
          completed: completedCount
        },
        totalRevenue: revenue.totalRevenue,
        averageOrderValue: totalOrders > 0 
          ? Math.round(revenue.totalRevenue / totalOrders * 100) / 100 
          : 0,
        completionRate
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching statistics'
    });
  }
};

export const getRecentActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const limit = Math.min(20, parseInt(req.query.limit as string, 10) || 10);

    const recentOrders = await Order.find({ user: userId, status: OrderStatus.ACTIVE })
      .sort({ updatedAt: -1 })
      .limit(limit);

    // Transform to include totalValue
    const ordersWithTotal = recentOrders.map(order => ({
      ...order.toJSON(),
      totalValue: order.services.reduce((sum, s) => sum + s.value, 0)
    }));

    res.json({
      success: true,
      data: ordersWithTotal
    });
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching recent activity'
    });
  }
};

export const getStatsByPeriod = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const { days = 7 } = req.query;
    const daysNum = Math.min(90, Math.max(1, parseInt(days as string, 10)));

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    const dailyStats = await Order.aggregate([
      {
        $match: {
          user: userObjectId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: {
            $sum: {
              $reduce: {
                input: '$services',
                initialValue: 0,
                in: { $add: ['$$value', '$$this.value'] }
              }
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: dailyStats.map(d => ({
        date: d._id,
        count: d.count,
        revenue: d.revenue
      }))
    });
  } catch (error) {
    console.error('Get stats by period error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching period statistics'
    });
  }
};
