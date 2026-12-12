import React, { useState, useRef, useEffect } from "react";
import { products } from "./products";
import { supabase } from "./supabaseClient";

const suggestions = [
  "I need a solar cable. What do you recommend?",
  "Explain EBXL and chemically cured XLPE.",
  "Which cables support 100A current?",
  "Help me understand cable specifications."
];

function findRelevantProducts(message) {
  const query = message.toLowerCase();

  // Extract requested current, e.g. 100A or 100 A.
  const currentMatch = query.match(/(\d+(?:\.\d+)?)\s*a\b/);
  const requiredCurrent = currentMatch ? Number(currentMatch[1]) : null;

  // Identify rating basis.
  const basis = query.includes("ebxl")
    ? "ebxl"
    : (query.includes("chemical") || query.includes("chemically cured"))
      ? "chemicalXlpe"
      : null;

  // Identify installation method.
  const installation =
    /\b(ground|ground installation|buried|underground)\b/.test(query)
      ? "Ground"
      : /\b(duct|duct installation)\b/.test(query)
        ? "Duct"
        : /\b(air|air installation|free air)\b/.test(query)
          ? "Air"
          : null;

  // Exact numerical filtering when all three requirements are available.
  if (requiredCurrent !== null && basis && installation) {
    const ratingKey = `${basis}${installation}A`;

    return products
      .filter(product => {
        const rating = Number(product.currentRatings?.[ratingKey]);
        return Number.isFinite(rating) && rating >= requiredCurrent;
      })
      .sort((a, b) =>
        (a.crossSectionValue ?? Infinity) -
        (b.crossSectionValue ?? Infinity)
      )
      .slice(0, 12);
  }

  // Keyword-based retrieval for general questions.
  const words = query
    .replace(/[^a-z0-9.]+/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2);

  return products
    .map(product => {
      const searchable = [
        product.name,
        product.code,
        product.category,
        product.conductorMaterial,
        product.crossSection,
        product.insulation,
        product.outerSheath,
        product.standard,
        ...(product.application || []),
        JSON.stringify(product.currentRatings || {}),
        JSON.stringify(product.technicalData || {})
      ].join(" ").toLowerCase();

      const score = words.reduce(
        (total, word) => total + (searchable.includes(word) ? 1 : 0),
        0
      );

      return { product, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map(item => item.product);
}

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm Siechem AI Assistant. 👋\n\nI can help you explore cable specifications, understand technical requirements and find relevant products from the Siechem catalogue.\n\nWhat kind of cable are you looking for?"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: message }
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const relevantProducts = findRelevantProducts(message);

      const conversation = updatedMessages
        .slice(-8)
        .map(item => `${item.role === "user" ? "User" : "Assistant"}: ${item.content}`)
        .join("\n\n");

      const { data, error } = await supabase.functions.invoke(
        "siechem-ai",
        {
          body: {
            message: conversation,
            products: relevantProducts
          }
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data?.answer || "I couldn't generate a response. Please try again."
        }
      ]);
    } catch (error) {
      console.error("Siechem AI error:", error);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "I'm having trouble connecting right now. Please try again in a moment."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sf-assistant-root" style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.icon}>✦</div>
          <div>
            <h1 style={styles.heading}>Siechem AI Assistant</h1>
            <p style={styles.subtitle}>
              Your intelligent cable information companion
            </p>
          </div>
          <span style={styles.status}>● ONLINE</span>
        </div>

        <div style={styles.chat}>
          <div style={styles.messages}>
            {messages.map((item, index) => (
              <div
                key={index}
                style={{
                  ...styles.messageRow,
                  justifyContent: item.role === "user" ? "flex-end" : "flex-start"
                }}
              >
                <div
                  style={{
                    ...styles.bubble,
                    ...(item.role === "user"
                      ? styles.userBubble
                      : styles.aiBubble)
                  }}
                >
                  {item.role === "assistant" && (
                    <div style={styles.sender}>SIECHEM AI</div>
                  )}
                  <div style={styles.messageText}>{item.content}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div style={styles.messageRow}>
                <div style={styles.aiBubble}>
                  <span style={styles.typing}>Siechem AI is thinking...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && (
            <div style={styles.suggestions}>
              <p style={styles.suggestionTitle}>TRY ASKING</p>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  style={styles.suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                >
                  {suggestion} →
                </button>
              ))}
            </div>
          )}

          <form
            style={styles.inputArea}
            onSubmit={event => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              style={styles.input}
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Describe your cable requirements..."
              disabled={loading}
            />
            <button
              type="submit"
              style={styles.sendButton}
              disabled={loading || !input.trim()}
            >
              {loading ? "..." : "Send ↑"}
            </button>
          </form>

          <p style={styles.disclaimer}>
            AI-generated information based on available catalogue records.
            Final cable selection requires engineering verification.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 76px)",
    background: "#f2f6fb",
    padding: "38px 5%",
    color: "#10203a"
  },
  container: {
    maxWidth: "1000px",
    margin: "0 auto"
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "25px",
    flexWrap: "wrap"
  },
  icon: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    background: "#078bc7",
    color: "white",
    display: "grid",
    placeItems: "center",
    fontSize: "28px"
  },
  heading: {
    fontSize: "27px",
    fontWeight: "750",
    color: "#10203a"
  },
  subtitle: {
    color: "#64748b",
    marginTop: "5px",
    fontSize: "14px"
  },
  status: {
    marginLeft: "auto",
    color: "#15966b",
    fontSize: "12px",
    fontWeight: "700",
    background: "#e2f7ed",
    padding: "8px 12px",
    borderRadius: "20px"
  },
  chat: {
    background: "white",
    border: "1px solid #dce5f0",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 5px 24px rgba(16,32,58,0.06)"
  },
  messages: {
    minHeight: "350px",
    maxHeight: "480px",
    overflowY: "auto",
    padding: "25px"
  },
  messageRow: {
    display: "flex",
    marginBottom: "18px"
  },
  bubble: {
    maxWidth: "82%",
    padding: "15px 18px",
    borderRadius: "13px",
    lineHeight: "1.65",
    fontSize: "14px",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere"
  },
  aiBubble: {
    background: "#f0f5fa",
    color: "#26364d",
    border: "1px solid #e1e9f2",
    borderTopLeftRadius: "3px"
  },
  userBubble: {
    background: "#087fb7",
    color: "white",
    borderTopRightRadius: "3px"
  },
  sender: {
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "1.3px",
    color: "#078bc7",
    marginBottom: "7px"
  },
  messageText: {
    whiteSpace: "pre-wrap"
  },
  typing: {
    color: "#64748b",
    fontSize: "13px"
  },
  suggestions: {
    padding: "0 25px 20px",
    display: "flex",
    flexWrap: "wrap",
    gap: "9px"
  },
  suggestionTitle: {
    width: "100%",
    color: "#8492a6",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "1.5px",
    marginBottom: "3px"
  },
  suggestion: {
    border: "1px solid #d5e2ef",
    background: "#ffffff",
    color: "#17638b",
    borderRadius: "9px",
    padding: "10px 13px",
    cursor: "pointer",
    fontSize: "12px",
    textAlign: "left"
  },
  inputArea: {
    display: "flex",
    gap: "10px",
    padding: "18px 22px",
    borderTop: "1px solid #e5edf5",
    background: "#fbfdff"
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: "14px",
    border: "1px solid #ccd8e5",
    borderRadius: "9px",
    fontSize: "14px",
    outlineColor: "#078bc7"
  },
  sendButton: {
    background: "#078bc7",
    color: "white",
    border: "none",
    borderRadius: "9px",
    padding: "0 22px",
    fontWeight: "700",
    cursor: "pointer"
  },
  disclaimer: {
    padding: "0 20px 17px",
    textAlign: "center",
    color: "#8492a6",
    fontSize: "11px",
    lineHeight: "1.5"
  }
};
