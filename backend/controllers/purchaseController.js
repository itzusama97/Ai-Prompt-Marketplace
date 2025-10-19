import Purchase from '../models/Purchase.js';
import Prompt from '../models/Prompt.js';
import User from '../models/User.js';
import Stripe from 'stripe';
import { createNotification } from './notificationController.js';

let stripe;
try {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (stripeKey && stripeKey.startsWith('sk_') && !stripeKey.includes('1234567890')) {
    stripe = new Stripe(stripeKey);
    console.log('✅ Stripe initialized successfully');
  } else {
    console.warn('⚠️ Stripe secret key not found, invalid, or using placeholder - using development mode');
    stripe = null;
  }
} catch (error) {
  console.error('❌ Stripe initialization failed:', error.message);
  stripe = null;
}

// @desc    Create Stripe checkout session
// @route   POST /api/purchases/checkout
// @access  Private
export const createCheckoutSession = async (req, res) => {
  try {
    const { promptId } = req.body;

    const prompt = await Prompt.findById(promptId);
    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    // Get client URL from environment
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    if (!stripe) {
      // Development mode: create a mock Stripe session that redirects to success
      console.log('Using development mode for payment processing');
      const sessionId = 'cs_dev_' + Date.now();
        
        // Simulate webhook processing after a delay
        setTimeout(async () => {
          try {
            // Create purchase record
            await Purchase.create({
              userId: req.user._id,
              promptId,
              amount: prompt.price,
              paymentId: sessionId,
              status: 'completed'
            });

            // Add prompt to user's purchased prompts
            await User.findByIdAndUpdate(req.user._id, {
              $addToSet: { purchasedPrompts: promptId }
            });

            // Increment prompt purchase count
            await Prompt.findByIdAndUpdate(promptId, {
              $inc: { purchaseCount: 1 }
            });

            // Update creator's earnings
            await User.findByIdAndUpdate(prompt.creator, {
              $inc: { totalEarnings: prompt.price }
            });

            // Create notification for prompt creator
            await createNotification(
              prompt.creator,
              req.user._id,
              promptId,
              'purchase',
              `${req.user.username} purchased your prompt "${prompt.title}" for $${prompt.price}`
            );

            console.log(`Dev purchase completed for user ${req.user._id}, prompt ${promptId}`);
          } catch (error) {
            console.error('Dev webhook simulation error:', error);
          }
        }, 500); // 0.5 second delay to simulate payment processing
        
        return res.json({
          success: true,
          data: {
            sessionId,
            url: `${clientUrl}/purchase-success?session_id=${sessionId}&prompt_id=${promptId}`,
            isDevelopment: true
          }
        });
    }

    // Check if user is trying to purchase their own prompt
    if (prompt.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot purchase your own prompt'
      });
    }

    // Check if user already purchased this prompt
    const user = await User.findById(req.user._id);
    if (user.purchasedPrompts.includes(promptId)) {
      return res.status(400).json({
        success: false,
        message: 'You have already purchased this prompt'
      });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: prompt.title,
              description: prompt.description.substring(0, 300), // Limit description length
              images: prompt.outputImage ? [prompt.outputImage] : [],
            },
            unit_amount: Math.round(prompt.price * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${clientUrl}/purchase-success?session_id={CHECKOUT_SESSION_ID}&prompt_id=${promptId}`,
      cancel_url: `${clientUrl}/purchase-cancelled?prompt_id=${promptId}`,
      metadata: {
        promptId: promptId.toString(),
        userId: req.user._id.toString(),
      },
      customer_email: req.user.email, // Pre-fill email
      allow_promotion_codes: true,
    });

    res.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url
      }
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during checkout'
    });
  }
};

// @desc    Handle Stripe webhook
// @route   POST /api/purchases/webhook
// @access  Public
export const handleWebhook = async (req, res) => {
  if (!stripe) {
    return res.status(500).send('Stripe not configured');
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
      const { promptId, userId } = session.metadata;

      // Check if purchase already exists to prevent duplicates
      const existingPurchase = await Purchase.findOne({ paymentId: session.id });
      if (existingPurchase) {
        console.log(`Purchase already processed for session ${session.id}`);
        return res.json({ received: true });
      }

      // Get prompt and user details
      const prompt = await Prompt.findById(promptId);
      const buyer = await User.findById(userId);
      const amount = session.amount_total / 100;

      // Create purchase record
      const purchase = await Purchase.create({
        userId,
        promptId,
        amount,
        paymentId: session.id,
        status: 'completed'
      });

      // Add prompt to user's purchased prompts
      await User.findByIdAndUpdate(userId, {
        $addToSet: { purchasedPrompts: promptId }
      });

      // Increment prompt purchase count
      await Prompt.findByIdAndUpdate(promptId, {
        $inc: { purchaseCount: 1 }
      });

      // Update creator's earnings
      await User.findByIdAndUpdate(prompt.creator, {
        $inc: { totalEarnings: amount }
      });

      // Create notification for prompt creator
      await createNotification(
        prompt.creator,
        userId,
        promptId,
        'purchase',
        `${buyer.username} purchased your prompt "${prompt.title}" for $${amount}`
      );

      console.log(`Purchase completed for user ${userId}, prompt ${promptId}`);
    } catch (error) {
      console.error('Error processing webhook:', error);
      return res.status(500).send('Webhook processing failed');
    }
  }

  // Handle payment failure
  if (event.type === 'checkout.session.async_payment_failed') {
    const session = event.data.object;
    
    try {
      const { promptId, userId } = session.metadata;
      
      // Update purchase status to failed
      await Purchase.findOneAndUpdate(
        { paymentId: session.id },
        { status: 'failed' }
      );

      console.log(`Payment failed for user ${userId}, prompt ${promptId}`);
    } catch (error) {
      console.error('Error processing failed payment:', error);
    }
  }

  res.json({ received: true });
};

// @desc    Verify Stripe session
// @route   GET /api/purchases/verify-session/:sessionId
// @access  Private
export const verifySession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Check if it's a development session
    if (sessionId.startsWith('cs_dev_') || sessionId.startsWith('cs_test_')) {
      // Find purchase by session ID
      const purchase = await Purchase.findOne({ paymentId: sessionId })
        .populate('promptId', 'title price description')
        .populate('userId', 'username email');
      
      if (purchase) {
        return res.json({
          success: true,
          data: {
            verified: true,
            purchase,
            prompt: purchase.promptId
          }
        });
      } else {
        // For development sessions, check if purchase was created (might be delayed)
        // Wait a bit and check again
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const retryPurchase = await Purchase.findOne({ paymentId: sessionId })
          .populate('promptId', 'title price description')
          .populate('userId', 'username email');
        
        if (retryPurchase) {
          return res.json({
            success: true,
            data: {
              verified: true,
              purchase: retryPurchase,
              prompt: retryPurchase.promptId
            }
          });
        }
        
        // If still not found, assume verified for development
        return res.json({
          success: true,
          data: {
            verified: true,
            purchase: null,
            prompt: null
          }
        });
      }
    }
    
    // For real Stripe sessions
    if (stripe && !sessionId.startsWith('cs_test_')) {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      if (session.payment_status === 'paid') {
        const purchase = await Purchase.findOne({ paymentId: sessionId })
          .populate('promptId', 'title price description')
          .populate('userId', 'username email');
        
        return res.json({
          success: true,
          data: {
            verified: true,
            purchase,
            prompt: purchase?.promptId
          }
        });
      }
    }
    
    res.json({
      success: false,
      data: { verified: false }
    });
  } catch (error) {
    console.error('Session verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying session'
    });
  }
};

// @desc    Get user purchases
// @route   GET /api/purchases/user/:userId
// @access  Private
export const getUserPurchases = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is authorized
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these purchases'
      });
    }

    const purchases = await Purchase.find({ userId })
      .populate('promptId')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: purchases
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching purchases'
    });
  }
};

// @desc    Verify purchase
// @route   GET /api/purchases/verify/:promptId
// @access  Private
export const verifyPurchase = async (req, res) => {
  try {
    const { promptId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    const hasPurchased = user.purchasedPrompts.includes(promptId);

    res.json({
      success: true,
      data: {
        hasPurchased,
        isCreator: false
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while verifying purchase'
    });
  }
};

// @desc    Get purchase stats for dashboard
// @route   GET /api/purchases/stats
// @access  Private
export const getPurchaseStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user's prompts
    const userPrompts = await Prompt.find({ creator: userId });
    const promptIds = userPrompts.map(prompt => prompt._id);
    
    // Get purchase stats
    const totalSales = await Purchase.countDocuments({ 
      promptId: { $in: promptIds },
      status: 'completed'
    });
    
    const totalRevenue = await Purchase.aggregate([
      {
        $match: {
          promptId: { $in: promptIds },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);
    
    const recentPurchases = await Purchase.find({
      promptId: { $in: promptIds },
      status: 'completed'
    })
    .populate('userId', 'username email')
    .populate('promptId', 'title price')
    .sort({ createdAt: -1 })
    .limit(10);

    res.json({
      success: true,
      data: {
        totalSales,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        recentPurchases
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching purchase stats'
    });
  }
};