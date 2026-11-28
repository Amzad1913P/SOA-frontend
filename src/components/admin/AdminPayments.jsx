import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");

  const token = () => localStorage.getItem("token");

  const fetchPayments = async () => {
    try {
      const res = await axios.get("/Payment/getallpayments", {
        headers: { token: token() }
      });
      setPayments(res.data.payments || []);
      setMessage(res.data.message || "");
    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot load payments.");
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const total = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

  const statusClass = (s) => {
    if (s === "paid") return "badge-green";
    if (s === "pending") return "badge-yellow";
    return "badge-red";
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>All Payment Records</h2>
        <button className="btn-ghost" onClick={fetchPayments}>Refresh</button>
      </div>

      {message && <p className="msg-info">{message}</p>}

      {payments.length > 0 && (
        <div className="stat-row">
          <div className="stat-card">
            <span className="stat-label">Total Payments</span>
            <span className="stat-value">{payments.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Revenue</span>
            <span className="stat-value">₹{total.toLocaleString()}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Paid</span>
            <span className="stat-value">{payments.filter(p => p.status === "paid").length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{payments.filter(p => p.status === "pending").length}</span>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>User ID</th>
              <th>Enrollment ID</th>
              <th>Amount (₹)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.length > 0 ? payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.userid}</td>
                <td>{p.enrolmentid}</td>
                <td>₹{p.amount}</td>
                <td><span className={`badge ${statusClass(p.status)}`}>{p.status}</span></td>
              </tr>
            )) : (
              <tr><td colSpan="5" className="empty-cell">No payment records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
