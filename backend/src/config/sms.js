module.exports = {
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER
  },
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1',
    sns: {
      region: process.env.AWS_SNS_REGION || 'us-east-1'
    }
  },
  provider: process.env.SMS_PROVIDER || 'twilio', // 'twilio' or 'aws'
  defaultCountryCode: process.env.DEFAULT_COUNTRY_CODE || '+1',
  messageTemplates: {
    verification: 'Your verification code is: {code}. Valid for 10 minutes.',
    bookingConfirmation: 'Your booking has been confirmed. Booking ID: {bookingId}',
    bookingUpdate: 'Your booking status has been updated to: {status}',
    driverAssigned: 'Driver {driverName} has been assigned to your delivery. Contact: {driverPhone}'
  }
};
