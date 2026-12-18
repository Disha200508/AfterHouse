import { createHmac, timingSafeEqual } from 'crypto';

function getCredentials() {
 const keyId = process.env.RAZORPAY_KEY_ID || '';
 const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
 return { keyId, keySecret };
}

export function razorpayConfigured() {
 const { keyId, keySecret } = getCredentials();
 return Boolean(keyId && keySecret);
}

function authHeader(keyId: string, keySecret: string) {
 return 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
}

export async function createRzpOrder(opts: {
 amount: number;
 currency: 'inr' | 'usd';
 receipt: string;
}) {
 const { keyId, keySecret } = getCredentials();
 if (!keyId || !keySecret) {
  throw new Error('Razorpay keys are not configured.');
 }
 const res = await fetch('https://api.razorpay.com/v1/orders', {
  method: 'POST',
  headers: {
   Authorization: authHeader(keyId, keySecret),
   'Content-Type': 'application/json',
  },
  body: JSON.stringify({
   amount: opts.amount,
   currency: opts.currency.toUpperCase(),
   receipt: opts.receipt,
  }),
 });
 if (!res.ok) {
  const err = await res.text();
  throw new Error(`Razorpay order creation failed: ${err}`);
 }
 const data = (await res.json()) as { id: string; amount: number; currency: string };
 return { orderId: data.id, amount: data.amount, currency: data.currency, keyId };
}

export function verifyRzpSignature(orderId: string, paymentId: string, signature: string) {
 const { keySecret } = getCredentials();
 if (!keySecret || !orderId || !paymentId || !signature) return false;
 const expected = createHmac('sha256', keySecret)
  .update(`${orderId}|${paymentId}`)
  .digest('hex');
 const a = Buffer.from(expected, 'utf8');
 const b = Buffer.from(signature, 'utf8');
 return a.length === b.length && timingSafeEqual(a, b);
}

export async function fetchRzpPayment(paymentId: string) {
 const { keyId, keySecret } = getCredentials();
 if (!keyId || !keySecret) return null;
 const res = await fetch(
  `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
  {
   headers: { Authorization: authHeader(keyId, keySecret) },
  }
 );
 if (!res.ok) return null;
 return (await res.json()) as {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
 };
}
