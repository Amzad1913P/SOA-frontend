import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const token = () => localStorage.getItem("token");

  const fetchFeedbacks = async () => {
    setMessage("");
    setLoading(true);
    try {
      const res = await axios.get("/Course/getfeedback", {
        headers: { Token: token() },
      });

      // Backend returns a raw array when successful
      if (Array.isArray(res.data)) {
        setFeedbacks(res.data);
      } else if (res.data?.code === "403" || res.data?.code === 403) {
        setMessage("Access denied. Admin only.");
        setFeedbacks([]);
      } else {
        setMessage(res.data?.message || "Could not load feedback.");
        setFeedbacks([]);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Student Feedback</h2>
        <button className="btn-ghost" onClick={fetchFeedbacks} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {message && <p className="msg-info">{message}</p>}

      {feedbacks.length > 0 && (
        <div className="stat-row" style={{ marginBottom: "1rem" }}>
          <div className="stat-card">
            <span className="stat-label">Total Responses</span>
            <span className="stat-value">{feedbacks.length}</span>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Student ID</th>
              <th>Feedback</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.length > 0 ? (
              feedbacks.map((f, index) => (
                <tr key={f.id}>
                  <td>{index + 1}</td>
                  <td>{f.studentId ?? "—"}</td>
                  <td style={{ maxWidth: 500, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {f.feedback}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{formatDate(f.createdAt)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-cell">
                  {loading ? "Loading feedback..." : "No feedback submitted yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
