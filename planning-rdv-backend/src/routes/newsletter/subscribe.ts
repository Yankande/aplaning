import express from 'express';
import EmailSubscription from '../../models/EmailSubscription';
import { sendEmail } from '../../services/notificationService';
import { newsletterTemplate } from '../../templates/newsletter';

const router = express.Router();

/**
 * @swagger
 * /api/newsletter/subscribe:
 *   post:
 *     summary: Subscribe an email to the newsletter
 *     tags: [Newsletter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: The email to subscribe
 *               source:
 *                 type: string
 *                 description: The source of the subscription (e.g., coming-soon-page, landing-page)
 *     responses:
 *       200:
 *         description: Email successfully subscribed
 *       400:
 *         description: Invalid email or missing parameters
 *       409:
 *         description: Email already subscribed
 *       500:
 *         description: Server error
 */
router.post('/subscribe', async (req, res) => {
  try {
    const { email, source = 'coming-soon-page' } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if already subscribed
    const existingSubscription = await EmailSubscription.findOne({ email });
    if (existingSubscription) {
      return res.status(200).json({
        success: true,
        message: 'Vous êtes déjà inscrit à notre newsletter. Merci de votre intérêt !',
        alreadySubscribed: true
      });
    }

    // Create new subscription
    const newSubscription = new EmailSubscription({
      email,
      source,
      date: new Date(),
      confirmed: false
    });

    // Save to database
    await newSubscription.save();

    console.log(`📧 New newsletter subscription: ${email} (from ${source})`);

      // Send confirmation email
      try {
        const unsubscribeLink = `${process.env.FRONTEND_URL || 'https://aplanning.eu'}/unsubscribe?email=${encodeURIComponent(email)}`;
        
        await sendEmail(
          email,
          'Bienvenue à la newsletter PLANNING+',
          'newsletter-welcome',
          {
            unsubscribeLink
          }
        );
    
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // We continue even if email sending fails, as the subscription was successful
      }    // Return success
    return res.status(200).json({
      success: true,
      message: 'Successfully subscribed to the newsletter'
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while processing your subscription'
    });
  }
});

export default router;
