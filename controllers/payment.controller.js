import payment from '../models/payment.model.js';
import AppError from '../utils/error.util.js';
import { razorpay } from '../server.js';


const getRazorpayApiKey = async (req, res, next) => {
    try{
        res.status(200).json({
            success: true,
            message: 'Razarpay API key',
            key: process.env.RAZORPAY_KEY_ID
        })
    }
    catch{
        return next(new AppError(e.message, 500));
    }
};

const buySubscription = async (req, res, next) => {
   try{
    const {id} = req.user;
    const user = await User.findById(id);

    if(user) {
        return next(new AppError('unauthorized please login', 401));

    }
    if(user.role === 'ADMIN'){
        return next(new AppError('Admin cannot purchase the subscription', 401));
    }
    const subscription = await razorpay.subscription.create({
        plan_id: process.env.RAZORPAY_PLAN_ID,
        customer_notify: 1
    });
    user.subscription.id = subscription.id;
    user.subscription.status = subscription.status;

    await user.save();

    res.status(200).json({
        success: true,
        message: 'subscribed successfully',
        subscription_id: subscription.id
    });
   }
   catch(e) {
    return next(new AppError(e.message, 401));
   }
};

const verifySubscription = async (req, res, next) => {
   try{
    const {id} = req.user;
    const {razorpay_payment_id, razorpay_signature, razorpay_subscription_id} = req.body;

    const user = await User.findById(id);
    if(!user){
        return next(new AppError('Unauthorized, please login', 500));

    }
    const subscriptionId = user.subscription.id;

    const generatedSignature = crypto
        .ceate.Hmac('sha256', process.env.RAZOPPAY_SECRET)
        .update(`${razorpay_payment_id} | ${subscriptionId}`)
        .digest('hex')

    if(generatedSignature !== razorpay_signature){
        return next(new AppError('payment not verified, please try again', 401));

    }

    await payment.create({
        razorpay_payment_id,
        razorpay_signature,
        razorpay_subscription_id,
    });

    user.subscription.status = 'active';
    await user.save();

    res.status(200).json({
        success: true,
        message: 'Paymeent verified successfully!'
    })
   }
   catch(e) {
    return next(new AppError(e.message, 500));
   }
};

const cancelSubscription = async (req, res, next) => {
    try{
        const { id } = req.user;
    const user = await User.findById(id);

    if(user) {
        return next(new AppError('unauthorized please login', 401));

    }
    if(user.role === 'ADMIN'){
        return next(new AppError('Admin cannot purchase the subscription', 401));
    }
    const subscriptionId = user.subscription.id;

    const subscription = await razorpay.subscriptions.cancel(subscriptionId);
    user.subscription.status = subscription.status;
    await user.save();
    }
    catch(e){
        return next(new AppError(e.message, 500));
    }
};

const allPayments = async (req, res, next) => {
    const { count } = req.query;

    const subscription = await razorpay.subscriptions.all({
        count: count || 10
    });
    res.status(200).json({
        success: true,
        message: 'All payments!',
        subscription
    })
};

export {getRazorpayApiKey, buySubscription, verifySubscription, cancelSubscription, allPayments};