import { loadStripe } from '@stripe/stripe-js';
const stripePromise = loadStripe('your-publishable-key'); // Replace with your actual Stripe publishable key

export default function PremiumCard({ label, price, duration }) {
  const handlePurchase = async () => {
    try {
      const stripe = await stripePromise;

      const res = await fetch('https://your-backend.com/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: label, duration }),
      });

      const session = await res.json();
      await stripe.redirectToCheckout({ sessionId: session.id });
    } catch (err) {
      console.error('Stripe checkout error:', err);
      alert('Something went wrong. Please try again.');
    }
  };

  return (
    <div style={{
      background: '#1e293b',
      color: '#fff',
      padding: 16,
      borderRadius: 12,
      minWidth: 180,
      textAlign: 'center',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    }}>
      <h4 style={{ fontSize: 18, marginBottom: 6 }}>👑 {label} Plan</h4>
      <p style={{ fontSize: 16 }}>{price}</p>
      <p style={{ fontSize: 12, marginBottom: 10 }}>Ad-free for {duration} day{duration > 1 ? 's' : ''}</p>
      <button
        onClick={handlePurchase}
        style={{
          padding: '8px 16px',
          backgroundColor: '#0ea5a5',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          cursor: 'pointer',
        }}
      >
        Unlock Now
      </button>
    </div>
  );
}