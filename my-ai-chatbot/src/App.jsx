import { useState } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    // Display user's message
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

    setMessage("");
    setLoading(true);

    try {
      // Send message to Node.js backend
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      // Display Gemini's response
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: error.message || "Unable to connect to AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>My AI Assistant 🤖</h1>

      <div className="chat-container">
        <div className="messages">
          {messages.length === 0 ? (
            <h2>How can I help you today?</h2>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.role === "user" ? "user-message" : "bot-message"
                }>
                {msg.text}
              </div>
            ))
          )}

          {loading && <div className="bot-message">Gemini is thinking...</div>}
        </div>

        <form className="input-container" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Ask me anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
