import {Router} from 'express';
import {authorizedRoles, isLoggedIn} from '../middlewares/auth.middlewares.js';

import {getRazorpayApiKey, buySubscription, verifySubscription, cancelSubscription, allPayments} from '../controllers/payment.controller.js';

const router = Router();

router
    .route('/razorpay-key')
    .get(isLoggedIn, getRazorpayApiKey);

router
    .route('/subscribe')
    .post(isLoggedIn, buySubscription);

router
    .route('/verify')
    .post(isLoggedIn, verifySubscription);

router
    .route('/unsubscribe')
    .post(isLoggedIn, cancelSubscription);

router
    .route('/')
    .get(isLoggedIn, authorizedRoles('ADMIN'), allPayments);

export default router;