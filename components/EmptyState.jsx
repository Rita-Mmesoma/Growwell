export default function EmptyState({ query, onAsk }) {
  return (
    <div className="empty">
      <h3>“{query}” was not found</h3>
      <p>The assistant can write a full growing guide for it.</p>
      <button onClick={onAsk}>Ask the assistant</button>
    </div>
  );
}