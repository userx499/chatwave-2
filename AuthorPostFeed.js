export default function AuthorPostViewer({ posts, onClose }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: '#000',
      zIndex: 999,
      overflowY: 'auto',
      padding: 20,
    }}>
      <button onClick={onClose} style={{
        position: 'absolute', top: 20, right: 20, color: '#fff',
        fontSize: 24, background: 'none', border: 'none'
      }}>×</button>
      {posts.map(post => (
        <ViewPost key={post.id} post={post} darkMode={true} />
      ))}
    </div>
  );
}