import crypto from 'crypto';
import Razorpay from 'razorpay';

export function isRazorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function createPaymentOrder({ amountInInr, receipt, notes = {} }) {
  const amountPaise = Math.round(Number(amountInInr) * 100);

  if (isRazorpayConfigured()) {
    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes,
    });
    return {
      provider: 'razorpay',
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount: amountPaise,
      currency: order.currency,
    };
  }

  // Test-mode simulator when Razorpay keys are not supplied
  const simOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
  return {
    provider: 'test_simulator',
    keyId: 'rzp_test_simulator',
    orderId: simOrderId,
    amount: amountPaise,
    currency: 'INR',
  };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, provider }) {
  if (provider === 'test_simulator') {
    return Boolean(orderId && paymentId);
  }
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

