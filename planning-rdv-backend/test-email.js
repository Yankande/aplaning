// Test email script
require('dotenv').config();
const { sendEmail, testEmailConfiguration } = require('./dist/services/notificationService');

// Log environment variables
console.log('Environment variables:');
console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '[SET]' : '[NOT SET]');

async function runTest() {
  console.log('Testing email configuration...');
  const configValid = await testEmailConfiguration();
  console.log('Configuration valid:', configValid);

  if (configValid) {
    console.log('Sending test email...');
    const result = await sendEmail(
      'yannickkandee@gmail.com', // Replace with your email
      'Test Email from PLANNING+',
      'test-email',
      { userName: 'Test User' }
    );
    console.log('Email sent:', result);
  }
}

runTest().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
