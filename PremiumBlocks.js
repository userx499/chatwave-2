export default function PremiumBlocks({ posts, isPremium }) {
  if (!isPremium) {
    return (
      <div style={{
        background: '#fff',
        padding: 16,
        borderRadius: 12,
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        textAlign: 'center'
      }}>
        <p>This content is exclusive to premium members.</p>
        <button style={{
          marginTop: 8,
          background: '#0ea5a5',
          color: '#fff',
          padding: '8px 12px',
          borderRadius: 8,
          border: 'none'
        }}>Upgrade</button>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <h4 style={{ marginBottom: 8 }}>Premium Posts</h4>
      {posts.map((p, i) => (
        <div key={i} style={{
          background: '#fff',
          padding: 12,
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          marginBottom: 12
        }}>
          <strong>{p.title}</strong>
          <p>{p.content}</p>
        </div>
      ))}
    </div>
  );
}