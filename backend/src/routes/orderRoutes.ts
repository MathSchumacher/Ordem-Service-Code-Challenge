import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  advanceOrderState,
  softDeleteOrder,
  updateServiceStatus
} from '../controllers/orderController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';

const router = Router();

// All order routes require authentication
router.use(authMiddleware);

// Validation rules
const createOrderValidation = [
  body('lab')
    .trim()
    .notEmpty()
    .withMessage('Lab is required'),
  body('patient')
    .trim()
    .notEmpty()
    .withMessage('Patient is required'),
  body('customer')
    .trim()
    .notEmpty()
    .withMessage('Customer is required'),
  body('services')
    .isArray({ min: 1 })
    .withMessage('At least one service is required'),
  body('services.*.name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required'),
  body('services.*.value')
    .isNumeric()
    .withMessage('Service value must be a number')
    .custom((value) => value >= 0)
    .withMessage('Service value cannot be negative')
];

const updateServiceStatusValidation = [
  body('status')
    .isIn(['PENDING', 'DONE'])
    .withMessage('Status must be PENDING or DONE')
];

// Routes
router.post('/', validate(createOrderValidation), createOrder);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.patch('/:id', updateOrder);
router.patch('/:id/advance', advanceOrderState);
router.delete('/:id', softDeleteOrder);
router.patch('/:id/services/:serviceIndex', validate(updateServiceStatusValidation), updateServiceStatus);

export default router;

