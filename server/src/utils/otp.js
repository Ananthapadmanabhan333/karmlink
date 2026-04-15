const { v4: uuidv4 } = require('uuid');

const otpStore = new Map();

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const requestOTP = (phone) => {
  const otp = generateOTP();
  const key = `otp:${phone}`;
  const timestamp = Date.now();
  
  otpStore.set(key, {
    otp,
    attempts: 1,
    createdAt: timestamp,
    expiresAt: timestamp + 5 * 60 * 1000
  });
  
  return otp;
};

const verifyOTP = (phone, otp) => {
  const key = `otp:${phone}`;
  const record = otpStore.get(key);
  
  if (!record) {
    return { valid: false, message: 'OTP not requested. Please request a new OTP.' };
  }
  
  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
  }
  
  if (record.otp !== otp) {
    record.attempts += 1;
    
    if (record.attempts >= 3) {
      otpStore.delete(key);
      return { valid: false, message: 'Too many attempts. Please request a new OTP.' };
    }
    
    return { valid: false, message: `Invalid OTP. ${3 - record.attempts} attempts remaining.` };
  }
  
  otpStore.delete(key);
  return { valid: true, message: 'OTP verified successfully.' };
};

const cleanupExpiredOTPs = () => {
  const now = Date.now();
  for (const [key, record] of otpStore.entries()) {
    if (now > record.expiresAt) {
      otpStore.delete(key);
    }
  }
};

setInterval(cleanupExpiredOTPs, 60 * 1000);

module.exports = { requestOTP, verifyOTP };
