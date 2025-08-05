// SMS service using Twilio or AWS SNS
const twilio = require('twilio');
const AWS = require('aws-sdk');

// Configure Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Configure AWS SNS
const sns = new AWS.SNS({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

// Send SMS using Twilio
const sendSMSViaTwilio = async (to, message) => {
  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    return result;
  } catch (error) {
    console.error('Twilio SMS error:', error);
    throw new Error('Failed to send SMS via Twilio');
  }
};

// Send SMS using AWS SNS
const sendSMSViaSNS = async (to, message) => {
  try {
    const params = {
      Message: message,
      PhoneNumber: to
    };
    
    const result = await sns.publish(params).promise();
    return result;
  } catch (error) {
    console.error('AWS SNS SMS error:', error);
    throw new Error('Failed to send SMS via AWS SNS');
  }
};

// Send SMS (chooses provider based on configuration)
const sendSMS = async (to, message) => {
  try {
    const smsProvider = process.env.SMS_PROVIDER || 'twilio';
    
    if (smsProvider === 'twilio') {
      return await sendSMSViaTwilio(to, message);
    } else if (smsProvider === 'aws') {
      return await sendSMSViaSNS(to, message);
    } else {
      throw new Error('Invalid SMS provider configured');
    }
  } catch (error) {
    console.error('SMS sending error:', error);
    throw new Error('Failed to send SMS');
  }
};

// Send booking confirmation SMS
const sendBookingConfirmationSMS = async (phone, bookingId) => {
  try {
    const message = `Your booking #${bookingId} has been confirmed and is being processed. Track your delivery in real-time.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Booking confirmation SMS error:', error);
    throw new Error('Failed to send booking confirmation SMS');
  }
};

// Send status update SMS
const sendStatusUpdateSMS = async (phone, bookingId, status) => {
  try {
    const message = `Booking #${bookingId} status updated to: ${status}. Track your delivery in real-time.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Status update SMS error:', error);
    throw new Error('Failed to send status update SMS');
  }
};

// Send driver assignment SMS
const sendDriverAssignmentSMS = async (phone, bookingId, driverName) => {
  try {
    const message = `Driver ${driverName} has been assigned to your booking #${bookingId}. You'll receive updates as your delivery progresses.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Driver assignment SMS error:', error);
    throw new Error('Failed to send driver assignment SMS');
  }
};

// Send delivery complete SMS
const sendDeliveryCompleteSMS = async (phone, bookingId) => {
  try {
    const message = `Your booking #${bookingId} has been delivered successfully! Please rate your experience to help us improve our service.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Delivery complete SMS error:', error);
    throw new Error('Failed to send delivery complete SMS');
  }
};

// Send payment notification SMS
const sendPaymentNotificationSMS = async (phone, bookingId, paymentStatus) => {
  try {
    const message = paymentStatus === 'paid' 
      ? `Payment for booking #${bookingId} has been processed successfully.`
      : `Payment for booking #${bookingId} failed. Please try again.`;
    
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Payment notification SMS error:', error);
    throw new Error('Failed to send payment notification SMS');
  }
};

// Send OTP SMS
const sendOTPSMS = async (phone, otp) => {
  try {
    const message = `Your verification code is: ${otp}. This code will expire in 10 minutes.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('OTP SMS error:', error);
    throw new Error('Failed to send OTP SMS');
  }
};

// Send emergency SMS
const sendEmergencySMS = async (phone, bookingId, emergencyType) => {
  try {
    const message = `EMERGENCY: Issue with booking #${bookingId}. Type: ${emergencyType}. Our team is handling this.`;
    return await sendSMS(phone, message);
  } catch (error) {
    console.error('Emergency SMS error:', error);
    throw new Error('Failed to send emergency SMS');
  }
};

// Send bulk SMS
const sendBulkSMS = async (phoneNumbers, message) => {
  try {
    const results = [];
    
    for (const phone of phoneNumbers) {
      try {
        const result = await sendSMS(phone, message);
        results.push({ phone, success: true, result });
      } catch (error) {
        results.push({ phone, success: false, error: error.message });
      }
    }
    
    return results;
  } catch (error) {
    console.error('Bulk SMS error:', error);
    throw new Error('Failed to send bulk SMS');
  }
};

module.exports = {
  sendSMS,
  sendBookingConfirmationSMS,
  sendStatusUpdateSMS,
  sendDriverAssignmentSMS,
  sendDeliveryCompleteSMS,
  sendPaymentNotificationSMS,
  sendOTPSMS,
  sendEmergencySMS,
  sendBulkSMS
};
