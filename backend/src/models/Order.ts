import mongoose, { Schema } from 'mongoose';
import { 
  IOrderDocument, 
  OrderState, 
  OrderStatus, 
  ServiceStatus 
} from '../types/index.js';

const serviceSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true
    },
    value: {
      type: Number,
      required: [true, 'Service value is required'],
      min: [0, 'Service value cannot be negative']
    },
    status: {
      type: String,
      enum: Object.values(ServiceStatus),
      default: ServiceStatus.PENDING
    }
  },
  { _id: false }
);

const orderSchema = new Schema<IOrderDocument>(
  {
    lab: {
      type: String,
      required: [true, 'Lab is required'],
      trim: true
    },
    patient: {
      type: String,
      required: [true, 'Patient is required'],
      trim: true
    },
    customer: {
      type: String,
      required: [true, 'Customer is required'],
      trim: true
    },
    state: {
      type: String,
      enum: Object.values(OrderState),
      default: OrderState.CREATED
    },
    status: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.ACTIVE
    },
    services: {
      type: [serviceSchema],
      required: [true, 'At least one service is required'],
      validate: {
        validator: function (services: typeof serviceSchema[]) {
          return services && services.length > 0;
        },
        message: 'Order must have at least one service'
      }
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for total value calculation
orderSchema.virtual('totalValue').get(function () {
  return this.services.reduce((sum, service) => sum + service.value, 0);
});

// Index for efficient querying
orderSchema.index({ user: 1, state: 1, status: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrderDocument>('Order', orderSchema);
