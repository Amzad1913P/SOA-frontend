import { useState, useEffect } from "react";
import axios from "axios";

const EMPTY = { name: "", coursecode: "", instructor: "", instructorid: "", capacity: "", amount: "" };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [form, setForm] = useState(EMPTY);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const token = () => localStorage.getItem("token");

  const fetchCourses = async (pageNumber = 1) => {
    try {
      const res = await axios.get(`/Course/getallcourses/${pageNumber}/10`, {
        headers: { Token: token() }
      });
      if (Number(res.data.code) === 200) {
        setCourses(res.data.tasks || []);
        setPage(res.data.page || 1);
        setTotalPages(res.data.totalpages || 1);
        setMessage("");
      } else {
        setMessage(res.data.message || "Unable to load courses.");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    }
  };

  useEffect(() => { fetchCourses(1); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    const payload = {
      name: form.name,
      coursecode: form.coursecode,
      instructor: form.instructor,
      instructorid: Number(form.instructorid),
      capacity: Number(form.capacity),
      amount: Number(form.amount)
    };
    try {
      if (editingId) {
        await axios.put(`/Course/updatecourse/${editingId}`, payload, {
          headers: { Token: token() }
        });
        showToast(`✓ Course "${form.name}" updated successfully.`);
      } else {
        await axios.post("/Course/addcourse", payload, {
          headers: { Token: token() }
        });
        showToast(`✓ Course "${form.name}" (${form.coursecode}) created successfully.`);
      }
      setForm(EMPTY);
      setEditingId(null);
      setShowForm(false);
      fetchCourses(page);
    } catch (err) {
      setMessage(err.response?.data?.message || "Operation failed.");
    }
  };

  const startEdit = (c) => {
    setForm({
      name: c.name || "",
      coursecode: c.coursecode || "",
      instructor: c.instructor || "",
      instructorid: c.instructorid || "",
      capacity: c.capacity || "",
      amount: c.amount ?? ""
    });
    setEditingId(c.id);
    setShowForm(true);
  };

  const deleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await axios.delete(`/Course/deletecourse/${id}`, {
        headers: { Token: token() }
      });
      showToast("✓ Course deleted successfully.");
      fetchCourses(page);
    } catch (err) {
      setMessage(err.response?.data?.message || "Delete failed.");
    }
  };

  const cancelForm = () => {
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="panel">
      {toast && <div className="toast toast-success">{toast}</div>}
      <div className="panel-header">
        <h2>Manage Courses</h2>
        <div className="header-actions">
          <button className="btn-ghost" onClick={() => fetchCourses(page)}>Refresh</button>
          <button className="btn-primary" onClick={() => { cancelForm(); setShowForm(true); }}>
            + Add Course
          </button>
        </div>
      </div>

      {message && <p className="msg-info">{message}</p>}

      {showForm && (
        <form className="inline-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Course" : "New Course"}</h3>
          <div className="field-grid">
            <div className="field">
              <label>Course Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Java Programming" required />
            </div>
            <div className="field">
              <label>Course Code</label>
              <input name="coursecode" value={form.coursecode} onChange={handleChange} placeholder="CS101" required />
            </div>
            <div className="field">
              <label>Instructor Name</label>
              <input name="instructor" value={form.instructor} onChange={handleChange} placeholder="Dr. Smith" required />
            </div>
            <div className="field">
              <label>Instructor ID</label>
              <input type="number" name="instructorid" value={form.instructorid} onChange={handleChange} placeholder="101" required />
            </div>
            <div className="field">
              <label>Capacity</label>
              <input type="number" name="capacity" value={form.capacity} onChange={handleChange} placeholder="30" required />
            </div>
            <div className="field">
              <label>Fee Amount (₹)</label>
              <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="5000" />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId ? "Update Course" : "Add Course"}
            </button>
            <button type="button" className="btn-ghost" onClick={cancelForm}>Cancel</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Code</th>
              <th>Instructor</th>
              <th>Capacity</th>
              <th>Fee (₹)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? courses.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td><span className="badge">{c.coursecode}</span></td>
                <td>{c.instructor}</td>
                <td>{c.capacity}</td>
                <td>{c.amount ?? "—"}</td>
                <td>
                  <button className="btn-ghost sm" onClick={() => startEdit(c)}>Edit</button>
                  <button className="btn-danger sm" onClick={() => deleteCourse(c.id)}>Delete</button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="7" className="empty-cell">No courses found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => fetchCourses(page - 1)}>← Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => fetchCourses(page + 1)}>Next →</button>
      </div>
    </div>
  );
}
