import { useState } from "react";
import axios from "axios";

// amount comes from course.amount (fixed by admin, not editable by student)
export default function MakePayment({ enrolment, course, onClose, onPaid }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const token = () => localStorage.getItem("token");

  // Use the course fee as the fixed amount; fall back to 0 if course has no fee
  const fixedAmount = course?.amount ?? 0;

  const handlePay = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await axios.post(
        `/Payment/createpayment/${enrolment.id}/${fixedAmount}/paid`,
        null,
        { headers: { token: token() } }
      );
      onPaid(`✓ Payment of ₹${fixedAmount} for ${course?.name ?? "course"} completed successfully.`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Payment failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>Pay Tuition Fee</h3>

        {/* Course summary */}
        <table className="detail-table">
          <tbody>
            <tr><td>Course</td><td><strong>{course?.name ?? `#${enrolment.courseid}`}</strong></td></tr>
            <tr><td>Code</td><td><span className="badge">{course?.coursecode ?? "—"}</span></td></tr>
            <tr><td>Instructor</td><td>{course?.instructor ?? "—"}</td></tr>
            <tr><td>Enrollment ID</td><td>{enrolment.id}</td></tr>
            <tr>
              <td>Fee</td>
              <td>
                <strong style={{ fontSize: "1.1rem", color: "#6366f1" }}>
                  {fixedAmount > 0 ? `₹${fixedAmount}` : "Free"}
                </strong>
              </td>
            </tr>
          </tbody>
        </table>

        {fixedAmount === 0 && (
          <p className="msg-info" style={{ marginTop: 8 }}>
            This course has no fee. No payment required.
          </p>
        )}

        {message && <p className="msg-error">{message}</p>}

        <div className="modal-actions">
          {fixedAmount > 0 && (
            <button
              className="btn-primary"
              onClick={handlePay}
              disabled={loading}
            >
              {loading ? "Processing..." : `Confirm Payment ₹${fixedAmount}`}
            </button>
          )}
          <button className="btn-ghost" onClick={onClose}>
            {fixedAmount === 0 ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
