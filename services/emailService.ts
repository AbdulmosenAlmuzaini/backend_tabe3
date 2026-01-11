import emailjs from '@emailjs/browser';

// ============================================================
// CONFIGURATION: REPLACE THESE WITH YOUR EMAILJS CREDENTIALS
// Get these from https://dashboard.emailjs.com/
// ============================================================
const SERVICE_ID = 'YOUR_SERVICE_ID';   // e.g. 'service_x9s8f7d'
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // e.g. 'template_8d7f6g5'
const PUBLIC_KEY = 'YOUR_PUBLIC_KEY';   // e.g. 'user_Kjs87d...'

/**
 * Sends a password reset email using EmailJS.
 * @param toEmail The recipient's email address
 * @param resetLink The link to reset the password
 * @param recipientName Optional name of the recipient
 */
export const sendPasswordResetEmail = async (
  toEmail: string, 
  resetLink: string, 
  recipientName: string = 'Admin'
): Promise<boolean> => {
  try {
    // If credentials are not set, warn in console and return false (fallback to simulation)
    if (SERVICE_ID === 'YOUR_SERVICE_ID') {
      console.warn('EmailJS credentials are not set in services/emailService.ts. Falling back to simulation.');
      return false;
    }

    const templateParams = {
      to_email: toEmail,
      to_name: recipientName,
      reset_link: resetLink,
      message: `You requested a password reset. Click the link below to set a new password:`
    };

    await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
    console.log('Real email sent successfully to:', toEmail);
    return true;
  } catch (error) {
    console.error('Failed to send real email:', error);
    return false;
  }
};