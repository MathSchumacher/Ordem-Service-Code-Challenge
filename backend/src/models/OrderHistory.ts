import mongoose, { Schema } from 'mongoose';
import { IOrderHistoryDocument, OrderState } from '../types/index.js';

const orderHistorySchema = new Schema<IOrderHistoryDocument>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true
    },
    previousState: {
      type: String,
      enum: Object.values(OrderState),
      required: true
    },
    newState: {
      type: String,
      enum: Object.values(OrderState),
      required: true
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    reason: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Index for efficient querying by order
orderHistorySchema.index({ order: 1, changedAt: -1 });

export const OrderHistory = mongoose.model<IOrderHistoryDocument>(
  'OrderHistory',
  orderHistorySchema
);
