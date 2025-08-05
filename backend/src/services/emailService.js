// Email service using nodemailer or similar email provider
const nodemailer = require('nodemailer');

// Configure email transporter
const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send verification email
const sendVerificationEmail = async (email, token) => {
  try {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <h2>Welcome to Delivery App!</h2>
        <p>Please click the link below to verify your email address:</p>
        <a href="${verificationUrl}">Verify Email</a>
        <p>If you didn't create an account, please ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send verification email');
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, token) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: 'Reset Your Password',
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password. Click the link below to proceed:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send booking confirmation email
const sendBookingConfirmationEmail = async (email, bookingId) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: 'Booking Confirmed',
      html: `
        <h2>Booking Confirmed!</h2>
        <p>Your booking #${bookingId} has been confirmed and is being processed.</p>
        <p>We'll keep you updated on the status of your delivery.</p>
        <p>Thank you for choosing our service!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send booking confirmation email');
  }
};

// Send status update email
const sendStatusUpdateEmail = async (email, bookingId, status) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: `Booking Status Update - ${status}`,
      html: `
        <h2>Booking Status Update</h2>
        <p>Your booking #${bookingId} status has been updated to: <strong>${status}</strong></p>
        <p>Track your delivery in real-time through our app.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send status update email');
  }
};

// Send driver assignment email
const sendDriverAssignmentEmail = async (email, bookingId, driverName) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: 'Driver Assigned to Your Booking',
      html: `
        <h2>Driver Assigned</h2>
        <p>Driver <strong>${driverName}</strong> has been assigned to your booking #${bookingId}.</p>
        <p>You'll receive updates as your delivery progresses.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send driver assignment email');
  }
};

// Send delivery complete email
const sendDeliveryCompleteEmail = async (email, bookingId) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: 'Delivery Completed',
      html: `
        <h2>Delivery Completed!</h2>
        <p>Your booking #${bookingId} has been delivered successfully.</p>
        <p>Please rate your experience to help us improve our service.</p>
        <p>Thank you for choosing our delivery service!</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send delivery complete email');
  }
};

// Send payment notification email
const sendPaymentNotificationEmail = async (email, bookingId, paymentStatus) => {
  try {
    const subject = paymentStatus === 'paid' ? 'Payment Successful' : 'Payment Failed';
    const message = paymentStatus === 'paid' 
      ? `Payment for booking #${bookingId} has been processed successfully.`
      : `Payment for booking #${bookingId} failed. Please try again.`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject,
      html: `
        <h2>${subject}</h2>
        <p>${message}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send payment notification email');
  }
};

// Send system notification email
const sendSystemNotificationEmail = async (email, title, message) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@deliveryapp.com',
      to: email,
      subject: title,
      html: `
        <h2>${title}</h2>
        <p>${message}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send system notification email');
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendBookingConfirmationEmail,
  sendStatusUpdateEmail,
  sendDriverAssignmentEmail,
  sendDeliveryCompleteEmail,
  sendPaymentNotificationEmail,
  sendSystemNotificationEmail
};
