"use client";

import { useState, useEffect, useRef } from "react";

export default function CheckoutAssistant({ frictionType, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const hasTriggeredRef = useRef(false); // 🔥 prevents double trigger

  // ✅ FIXED auto trigger
  useEffect(() => {
    if (frictionType && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      sendMessage(null, frictionType);
    }
  }, [frictionType]);

  async function sendMessage(userText, friction = "user_message") {
    setLoading(true);

    let updatedMessages = [];

    // ✅ FIX: always use latest state
    setMessages(prev => {
      updatedMessages = userText
        ? [...prev, { role: "user", content: userText }]
        : prev;
      return updatedMessages;
    });

    setInput("");

    const res = await fetch("/api/recover", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: updatedMessages,
        frictionType: friction
      })
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    let aiReply = "";

    // add empty AI message
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value);
      aiReply += text;

      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: aiReply
        };
        return updated;
      });
    }

    setLoading(false);
  }

  return (
    <div style={{
      position: "fixed",
      bottom: "20px",
      right: "20px",
      width: "300px",
      background: "white",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
      display: "flex",
      flexDirection: "column"
    }}>
      {/* Header */}
      <div style={{
        padding: "10px",
        background: "#0070f3",
        color: "white",
        display: "flex",
        justifyContent: "space-between"
      }}>
        <span>Assistant</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "white" }}>✕</button>
      </div>

      {/* Messages */}
      <div style={{ padding: "10px", height: "200px", overflowY: "auto" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            textAlign: msg.role === "user" ? "right" : "left",
            marginBottom: "8px"
          }}>
            <span style={{
              background: msg.role === "user" ? "#0070f3" : "#eee",
              color: msg.role === "user" ? "white" : "black",
              padding: "6px 10px",
              borderRadius: "10px",
              display: "inline-block"
            }}>
              {msg.content || "..."}
            </span>
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: "flex", padding: "8px" }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type..."
          style={{ flex: 1 }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input || loading}
        >
          Send
        </button>
      </div>
    </div>
  );
}