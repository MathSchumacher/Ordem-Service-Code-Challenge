import { Response } from 'express';
import { Order, OrderHistory } from '../models/index.js';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import { 
  OrderState, 
  OrderStatus, 
  ServiceStatus,
  IOrderInput 
} from '../types/index.js';
import { 
  getNextState, 
  isTerminalState, 
  validateServices 
} from '../services/orderService.js';

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { lab, patient, customer, services } = req.body as IOrderInput;
    const userId = req.user?.userId;

    // Validate services
    const validation = validateServices(services);
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        error: validation.error
      });
      return;
    }

    // Create order with default state and status
    const order = await Order.create({
      lab,
      patient,
      customer,
      services: services.map(s => ({
        ...s,
        status: ServiceStatus.PENDING
      })),
      state: OrderState.CREATED,
      status: OrderStatus.ACTIVE,
      user: userId
    });

    res.status(201).json({
      success: true,
      data: order,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating order'
    });
  }
};

export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { 
      page = 1, 
      limit = 10, 
      state, 
      status = OrderStatus.ACTIVE,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Build query
    const query: Record<string, unknown> = { user: userId, status };
    if (state && Object.values(OrderState).includes(state as OrderState)) {
      query.state = state;
    }

    // Build sort
    const sort: Record<string, 1 | -1> = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute queries - use exec() instead of lean() to preserve virtuals
    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query)
    ]);

    // Transform orders to include totalValue
    const ordersWithTotal = orders.map(order => ({
      ...order.toJSON(),
      totalValue: order.services.reduce((sum, s) => sum + s.value, 0)
    }));

    res.json({
      success: true,
      data: ordersWithTotal,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching orders'
    });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const order = await Order.findOne({ _id: id, user: userId });
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found'
      });
      return;
    }

    // Get order history
    const history = await OrderHistory.find({ order: id })
      .sort({ changedAt: -1 })
      .populate('changedBy', 'email name');

    res.json({
      success: true,
      data: {
        order,
        history
      }
    });
  } catch (error) {
    console.error('Get order by id error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching order'
    });
  }
};

export const advanceOrderState = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const { reason } = req.body;

    const order = await Order.findOne({ _id: id, user: userId, status: OrderStatus.ACTIVE });
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found or already deleted'
      });
      return;
    }

    // Check if order is in terminal state
    if (isTerminalState(order.state)) {
      res.status(400).json({
        success: false,
        error: `Order is already in terminal state: ${order.state}. Cannot advance further.`
      });
      return;
    }

    // Get next valid state
    const nextState = getNextState(order.state);
    if (!nextState) {
      res.status(400).json({
        success: false,
        error: 'No valid transition available from current state'
      });
      return;
    }

    const previousState = order.state;

    // Update order state
    order.state = nextState;
    await order.save();

    // Create history record
    await OrderHistory.create({
      order: order._id,
      previousState,
      newState: nextState,
      changedBy: userId,
      reason
    });

    res.json({
      success: true,
      data: order,
      message: `Order advanced from ${previousState} to ${nextState}`
    });
  } catch (error) {
    console.error('Advance order state error:', error);
    res.status(500).json({
      success: false,
      error: 'Error advancing order state'
    });
  }
};

export const updateOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const { lab, patient, customer, services } = req.body;

    const order = await Order.findOne({ _id: id, user: userId, status: OrderStatus.ACTIVE });
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found or deleted'
      });
      return;
    }

    // Only allow editing orders in CREATED state
    if (order.state !== OrderState.CREATED) {
      res.status(400).json({
        success: false,
        error: 'Cannot edit order after it has been advanced. Only orders in CREATED state can be edited.'
      });
      return;
    }

    // If services are provided, validate them
    if (services) {
      const validation = validateServices(services);
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          error: validation.error
        });
        return;
      }
    }

    // Update fields
    if (lab) order.lab = lab;
    if (patient) order.patient = patient;
    if (customer) order.customer = customer;
    if (services) {
      order.services = services.map((s: { name: string; value: number; status?: string }) => ({
        name: s.name,
        value: s.value,
        status: s.status || ServiceStatus.PENDING
      }));
    }

    await order.save();

    // Return with totalValue
    const orderWithTotal = {
      ...order.toJSON(),
      totalValue: order.services.reduce((sum, s) => sum + s.value, 0)
    };

    res.json({
      success: true,
      data: orderWithTotal,
      message: 'Order updated successfully'
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating order'
    });
  }
};

export const softDeleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const order = await Order.findOneAndUpdate(
      { _id: id, user: userId, status: OrderStatus.ACTIVE },
      { status: OrderStatus.DELETED },
      { new: true }
    );

    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found or already deleted'
      });
      return;
    }

    res.json({
      success: true,
      data: order,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    console.error('Soft delete order error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting order'
    });
  }
};

export const updateServiceStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id, serviceIndex } = req.params;
    const { status } = req.body;
    const userId = req.user?.userId;

    if (!Object.values(ServiceStatus).includes(status)) {
      res.status(400).json({
        success: false,
        error: 'Invalid service status'
      });
      return;
    }

    const order = await Order.findOne({ _id: id, user: userId, status: OrderStatus.ACTIVE });
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Order not found'
      });
      return;
    }

    const idx = parseInt(serviceIndex, 10);
    if (idx < 0 || idx >= order.services.length) {
      res.status(400).json({
        success: false,
        error: 'Invalid service index'
      });
      return;
    }

    order.services[idx].status = status;
    await order.save();

    res.json({
      success: true,
      data: order,
      message: 'Service status updated successfully'
    });
  } catch (error) {
    console.error('Update service status error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating service status'
    });
  }
};
