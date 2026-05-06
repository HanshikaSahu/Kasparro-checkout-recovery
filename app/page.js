"use client";

import { useState } from "react";

export default function Home() {
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function callAI() {
    setReply("");
    setLoading(true);

    const res = await fetch("/api/recover", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userMessage: "Shipping is too expensive",
      }),
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value);
      setReply((prev) => prev + text);
    }

    setLoading(false);
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>Streaming AI Test</h1>

      <button onClick={callAI} disabled={loading}>
        {loading ? "Thinking..." : "Ask AI"}
      </button>

      <p style={{ marginTop: "20px", whiteSpace: "pre-wrap" }}>
        {reply}
      </p>
    </div>
  );
}