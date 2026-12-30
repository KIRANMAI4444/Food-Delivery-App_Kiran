import { Router } from 'express';
import {
  placeOrder,
  getMyOrders,
  getRestaurantOrders,
  updateOrderStatus,
  getOrderById, //updated
} from '../controllers/order.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Customer routes
router.post('/', protect, authorize('customer'), placeOrder);
router.get('/my', protect, authorize('customer'), getMyOrders);

// Restaurant owner routes
router.get('/restaurant', protect, getRestaurantOrders);
//router.put('/:id/status', protect, authorize('restaurant'), updateOrderStatus);
router.put('/:id/status', protect, updateOrderStatus);

//allows the tracking page to fetch a single order by its ID
router.get('/:id', protect, getOrderById);

export default router;
