"use client";
import { useState } from "react";
import ChatMessage from "./ChatMessage";

export default function Assistant({ chat, onClose }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);

  function submit() {
    chat.send(text, file);
    setText("");
    setFile(null);
  }

  return (
    <section className="panel" aria-label="Plant assistant">
      <div className="phead">
        <strong>Plant assistant</strong>
        <button className="ghost small" onClick={onClose}>Close</button>
      </div>

      <div className="log">
        {!chat.msgs.length && (
          <div className="msg a">Ask a question, or upload a photo of a sick leaf, a pest, or your soil test.</div>
        )}
        {chat.msgs.map((m, i) => <ChatMessage key={i} msg={m} />)}
        {chat.busy && <div className="msg a">Thinking…</div>}
      </div>

      <div className="pform">
        {file && (
          <div className="file">
            Attached: {file.name}{" "}
            <button className="ghost small" onClick={() => setFile(null)}>Remove</button>
          </div>
        )}
        <div className="row">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Why are my leaves yellow?"
            aria-label="Your question"
          />
          <button onClick={submit} disabled={chat.busy}>Send</button>
        </div>
        <label className="upload">
          <input type="file" accept="image/*,.pdf,.txt,.csv" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
          📎 Upload image or file
        </label>
      </div>
    </section>
  );
}