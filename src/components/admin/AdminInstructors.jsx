import { useState, useEffect } from "react";
import axios from "axios";

const EMPTY_FORM = { name: "", email: "", password: "" };

export default function AdminInstructors() {
  const [instructors, setInstructors] = useState([]);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const token = () => localStorage.getItem("token");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchInstructors = async () => {
    setMessage("");
    setLoading(true);
    try {
      const res = await axios.get("/Course/instructors", {
        headers: { Token: token() },
      });
      // Backend returns a raw array on success
      if (Array.isArray(res.data)) {
        setInstructors(res.data);
      } else if (res.data?.code === "403" || res.data?.code === 403) {
        setMessage("Access denied. Admin only.");
        setInstructors([]);
      } else {
        setMessage(res.data?.message || "Could not load instructors.");
        setInstructors([]);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const res = await axios.post(
        "/Course/addinstructor",
        { name: form.name, email: form.email, password: form.password },
        { headers: { Token: token() } }
      );
      const code = String(res.data?.code);
      if (code === "200") {
        showToast(`✓ Instructor "${form.name}" added successfully.`);
        setForm(EMPTY_FORM);
        setShowForm(false);
        fetchInstructors();
      } else {
        setMessage(res.data?.message || "Failed to add instructor.");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete instructor "${name}"?`)) return;
    setMessage("");
    try {
      const res = await axios.delete(`/Course/deleteinstructor/${id}`, {
        headers: { Token: token() },
      });
      const code = String(res.data?.code);
      if (code === "200") {
        showToast(`✓ Instructor "${name}" deleted.`);
        fetchInstructors();
      } else {
        setMessage(res.data?.message || "Delete failed.");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Delete failed.");
    }
  };

  const cancelForm = () => {
    setForm(EMPTY_FORM);
    setShowForm(false);
    setMessage("");
  };

  return (
    <div className="panel">
      {toast && <div className="toast toast-success">{toast}</div>}

      <div className="panel-header">
        <h2>Manage Instructors</h2>
        <div className="header-actions">
          <button className="btn-ghost" onClick={fetchInstructors} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>
          <button
            className="btn-primary"
            onClick={() => { cancelForm(); setShowForm(true); }}
          >
            + Add Instructor
          </button>
        </div>
      </div>

      {message && <p className="msg-info">{message}</p>}

      {showForm && (
        <form className="inline-form" onSubmit={handleAdd}>
          <h3>New Instructor</h3>
          <div className="field-grid">
            <div className="field">
              <label>Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Dr. Jane Smith"
                required
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Set a password"
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Adding..." : "Add Instructor"}
            </button>
            <button type="button" className="btn-ghost" onClick={cancelForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {instructors.length > 0 ? (
              instructors.map((ins) => (
                <tr key={ins.id}>
                  <td>{ins.id}</td>
                  <td>{ins.name}</td>
                  <td>{ins.email}</td>
                  <td>
                    <button
                      className="btn-danger sm"
                      onClick={() => handleDelete(ins.id, ins.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-cell">
                  {loading ? "Loading instructors..." : "No instructors found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
