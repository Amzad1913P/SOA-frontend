import { useState } from "react";
import axios from "axios";

export default function MyFeedback() {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" | "error"
  const [loading, setLoading] = useState(false);

  const token = () => localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMessage("");
    setLoading(true);
    try {
      const res = await axios.post(
        "/Course/feedback",
        { feedback: text.trim() },
        { headers: { Token: token() } }
      );
      const code = String(res.data?.code);
      if (code === "200") {
        setMessageType("success");
        setMessage("✓ Feedback submitted successfully. Thank you!");
        setText("");
      } else {
        setMessageType("error");
        setMessage(res.data?.message || "Could not submit feedback.");
      }
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Submit Feedback</h2>
      </div>

      <p style={{ color: "#6b7280", marginBottom: "1.25rem", fontSize: "0.95rem" }}>
        Share your thoughts about the platform. Your feedback helps us improve.
      </p>

      <form onSubmit={handleSubmit} style={{ maxWidth: 560 }}>
        <div className="field">
          <label htmlFor="feedback-text">Your Feedback</label>
          <textarea
            id="feedback-text"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your feedback here..."
            required
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid #d1d5db",
              borderRadius: 8,
              fontSize: "0.95rem",
              fontFamily: "inherit",
              resize: "vertical",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
            onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
          />
        </div>

        {message && (
          <p className={messageType === "success" ? "msg-success" : "msg-error"}
            style={{ marginTop: 8 }}>
            {message}
          </p>
        )}

        <div style={{ marginTop: "1rem" }}>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !text.trim()}
          >
            {loading ? "Submitting..." : "Submit Feedback"}
          </button>
        </div>
      </form>
    </div>
  );
}
