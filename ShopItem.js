export default function ShopItem({ title, cost, onBuy }) {
  return (
    <div style={{
      background: '#1e293b',
      color: '#fff',
      padding: 12,
      borderRadius: 10,
      minWidth: 160,
      textAlign: 'center',
      boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
    }}>
      <h4 style={{ marginBottom: 6 }}>{title}</h4>
      <p>🪙 {cost} coins</p>
      <button
        onClick={onBuy}
        style={{
          marginTop: 8,
          padding: '6px 12px',
          backgroundColor: '#0ea5a5',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
        }}
      >
        Buy
      </button>
    </div>
  );
}