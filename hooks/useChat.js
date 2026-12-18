"use client";
import { useState } from "react";
import { sendChat } from "@/lib/api";
import { toBase64 } from "@/lib/files";

export function useChat() {
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);

  async function send(question, file) {
    if (busy || (!question.trim() && !file)) return;
    const user = { role: "user", text: question || "Please analyse this file.", file: file?.name };
    const next = [...msgs, user];
    setMsgs(next);
    setBusy(true);
    try {
      const attachments = file ? [{ name: file.name, type: file.type, data: await toBase64(file) }] : [];
      const d = await sendChat(next, attachments);
      setMsgs([...next, { role: "assistant", short: d.short, full: d.full }]);
    } catch (e) {
      setMsgs([...next, { role: "assistant", short: "Sorry, I couldn't answer. " + e.message, full: "" }]);
    }
    setBusy(false);
  }

  return { msgs, busy, send };
}