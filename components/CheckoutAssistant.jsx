"use client";

import { useState, useEffect, useRef } from "react";

export default function CheckoutAssistant({ frictionType, cartContext, onClose, onAction }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const hasTriggeredRef = useRef(false);
  const messagesEndRef = useRef(null);

  // Drag state — start bottom-right
  const posRef = useRef({ x: window.innerWidth - 364, y: window.innerHeight - 420 });
  const [pos, setPos] = useState({ x: window.innerWidth - 364, y: window.innerHeight - 420 });
  const draggingRef = useRef(false);

  useEffect(() => {
    if (frictionType && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      sendMessage(null, frictionType);
    }
  }, [frictionType]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function onMouseDown(e) {
    e.preventDefault();
    draggingRef.current = true;
    const startX = e.clientX - posRef.current.x;
    const startY = e.clientY - posRef.current.y;

    function onMouseMove(e) {
      if (!draggingRef.current) return;
      const newX = e.clientX - startX;
      const newY = e.clientY - startY;
      posRef.current = { x: newX, y: newY };
      setPos({ x: newX, y: newY });
    }

    function onMouseUp() {
      draggingRef.current = false;
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }

  async function sendMessage(userText, friction = "user_message") {
    setLoading(true);

    const updatedMessages = userText
      ? [...messages, { role: "user", content: userText }]
      : messages;

    if (userText) setMessages(updatedMessages);
    setInput("");

    const res = await fetch("/api/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: updatedMessages,
        frictionType: friction,
        cartContext: cartContext,
      }),
    });

    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.message },
    ]);

    if (data.action && onAction) {
      onAction(data.action);
    }

    setLoading(false);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');

        .assistant-wrap {
          position: fixed;
          width: 340px;
          background: #ffffff;
          border: 1px solid #e8e6e1;
          border-radius: 20px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.12);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          z-index: 1000;
          animation: slideUp 0.25s ease;
          user-select: none;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .assistant-header {
          padding: 16px 18px;
          background: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: grab;
        }

        .assistant-header:active { cursor: grabbing; }

        .assistant-avatar {
          width: 32px;
          height: 32px;
          background: #333;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          flex-shrink: 0;
        }

        .assistant-header-text { flex: 1; }

        .assistant-name {
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          line-height: 1;
          margin-bottom: 2px;
        }

        .assistant-status {
          font-size: 11px;
          color: #888;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          background: #4caf50;
          border-radius: 50%;
          display: inline-block;
        }

        .drag-hint { color: #555; font-size: 10px; }

        .close-btn {
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          padding: 4px;
          border-radius: 6px;
          font-size: 16px;
          line-height: 1;
          transition: color 0.15s;
        }

        .close-btn:hover { color: #fff; }

        .messages-area {
          padding: 16px;
          min-height: 180px;
          max-height: 280px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: #fafaf8;
          cursor: default;
        }

        .messages-area::-webkit-scrollbar { width: 4px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: #ddd; border-radius: 4px; }

        .msg-bubble {
          max-width: 88%;
          padding: 10px 14px;
          border-radius: 14px;
          font-size: 13.5px;
          line-height: 1.5;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .msg-assistant {
          background: #fff;
          border: 1px solid #e8e6e1;
          color: #1a1a1a;
          border-bottom-left-radius: 4px;
          align-self: flex-start;
        }

        .msg-user {
          background: #1a1a1a;
          color: #fff;
          border-bottom-right-radius: 4px;
          align-self: flex-end;
        }

        .typing-dots {
          display: flex;
          gap: 4px;
          padding: 4px 0;
        }

        .typing-dots span {
          width: 6px;
          height: 6px;
          background: #ccc;
          border-radius: 50%;
          animation: bounce 1.2s infinite;
        }

        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }

        .input-area {
          padding: 12px 14px;
          background: #fff;
          border-top: 1px solid #f0ede8;
          display: flex;
          gap: 8px;
          align-items: center;
          cursor: default;
        }

        .chat-input {
          flex: 1;
          height: 38px;
          padding: 0 12px;
          border: 1.5px solid #e8e6e1;
          border-radius: 10px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          background: #fafaf8;
          outline: none;
          transition: border-color 0.15s;
          user-select: text;
          cursor: text;
        }

        .chat-input:focus { border-color: #1a1a1a; background: #fff; }
        .chat-input::placeholder { color: #bbb; }

        .send-btn {
          width: 38px;
          height: 38px;
          background: #1a1a1a;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.15s;
          flex-shrink: 0;
        }

        .send-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .send-btn:not(:disabled):hover { opacity: 0.8; }

        .send-icon {
          width: 16px;
          height: 16px;
          fill: none;
          stroke: #fff;
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
      `}</style>

      <div
        className="assistant-wrap"
        style={{ left: pos.x, top: pos.y }}
      >
        {/* Draggable Header */}
        <div className="assistant-header" onMouseDown={onMouseDown}>
          <div className="assistant-avatar">🛍</div>
          <div className="assistant-header-text">
            <p className="assistant-name">Sole Assistant</p>
            <p className="assistant-status">
              <span className="status-dot" /> Online
              <span className="drag-hint">· drag to move</span>
            </p>
          </div>
          <button
            className="close-btn"
            onClick={onClose}
            onMouseDown={(e) => e.stopPropagation()}
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="messages-area">
          {messages.length === 0 && (
            <div className="msg-bubble msg-assistant">
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`msg-bubble ${msg.role === "user" ? "msg-user" : "msg-assistant"}`}
            >
              {msg.content || (
                <div className="typing-dots">
                  <span /><span /><span />
                </div>
              )}
            </div>
          ))}
          {loading && messages.length > 0 && messages[messages.length - 1].role === "user" && (
            <div className="msg-bubble msg-assistant">
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="input-area">
          <input
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Enter" && !loading && input && sendMessage(input)}
            placeholder="Ask me anything..."
          />
          <button
            className="send-btn"
            onClick={() => input && sendMessage(input)}
            onMouseDown={(e) => e.stopPropagation()}
            disabled={!input || loading}
          >
            <svg className="send-icon" viewBox="0 0 24 24">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
