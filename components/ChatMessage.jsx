export default function ChatMessage({ msg }) {
  if (msg.role === "user") {
    return <div className="msg u">{msg.text}{msg.file ? `\n📎 ${msg.file}` : ""}</div>;
  }
  return (
    <div className="msg a">
      {msg.short}
      {msg.full && (
        <details>
          <summary>Full explanation</summary>
          {msg.full}
        </details>
      )}
    </div>
  );
}