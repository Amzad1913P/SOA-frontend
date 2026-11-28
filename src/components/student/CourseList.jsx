import { useState, useEffect } from "react";
import axios from "axios";

export default function CourseList() {
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [detail, setDetail] = useState(null);

  const token = () => localStorage.getItem("token");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchEnrolledIds = async () => {
    try {
      const res = await axios.get("/enrolment/getenroled", {
        headers: { token: token() }
      });
      const code = res.data.code === "200" || res.data.code === 200 ? 200 : 0;
      if (code === 200) {
        setEnrolledCourseIds(new Set((res.data.enrolments || []).map((e) => e.courseid)));
      }
    } catch { /* non-fatal */ }
  };

  const fetchCourses = async (pageNumber = 1) => {
    try {
      const res = await axios.get(`/Course/getallcourses/${pageNumber}/10`, {
        headers: { Token: token() }
      });
      if (Number(res.data.code) === 200) {
        const list = res.data.tasks || [];
        setCourses(list);
        applySearch(list, search);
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

  const applySearch = (list, q) => {
    if (!q) { setFiltered(list); return; }
    const lower = q.toLowerCase();
    setFiltered(
      list.filter(
        (c) =>
          c.name?.toLowerCase().includes(lower) ||
          c.coursecode?.toLowerCase().includes(lower) ||
          c.instructor?.toLowerCase().includes(lower)
      )
    );
  };

  useEffect(() => {
    fetchEnrolledIds();
    fetchCourses(1);
  }, []);

  const handleSearch = (val) => {
    setSearch(val);
    applySearch(courses, val);
  };

  const enrol = async (course) => {
    try {
      const res = await axios.post(
        "/enrolment/enrol",
        { courseid: course.id, instructorid: course.instructorid },
        { headers: { token: token() } }
      );
      // Show enrolment acknowledgement with course name and code
      showToast(`✓ Enrolled in ${course.name} (${course.coursecode}) successfully!`);
      setMessage("");
      setEnrolledCourseIds((prev) => new Set([...prev, course.id]));
    } catch (err) {
      setMessage(err.response?.data?.message || "Enrolment failed.");
    }
  };

  return (
    <div className="panel">
      {toast && <div className="toast toast-success">{toast}</div>}

      <div className="panel-header">
        <h2>Available Courses</h2>
        <button className="btn-ghost" onClick={() => { fetchEnrolledIds(); fetchCourses(page); }}>
          Refresh
        </button>
      </div>

      <input
        className="search-input"
        type="text"
        placeholder="Search by name, code or instructor..."
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
      />

      {message && <p className="msg-info">{message}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Course Name</th>
              <th>Code</th>
              <th>Instructor</th>
              <th>Capacity</th>
              <th>Fee (₹)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>
                  <button className="link-btn" onClick={() => setDetail(c)}>
                    {c.name}
                  </button>
                </td>
                <td><span className="badge">{c.coursecode}</span></td>
                <td>{c.instructor}</td>
                <td>{c.capacity}</td>
                <td>{c.amount != null ? `₹${c.amount}` : "Free"}</td>
                <td>
                  {enrolledCourseIds.has(c.id) ? (
                    <span className="badge badge-green">Enrolled</span>
                  ) : (
                    <button className="btn-primary sm" onClick={() => enrol(c)}>
                      Enrol
                    </button>
                  )}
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

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>{detail.name}</h3>
            <table className="detail-table">
              <tbody>
                <tr><td>Code</td><td><span className="badge">{detail.coursecode}</span></td></tr>
                <tr><td>Instructor</td><td>{detail.instructor}</td></tr>
                <tr><td>Instructor ID</td><td>{detail.instructorid}</td></tr>
                <tr><td>Capacity</td><td>{detail.capacity}</td></tr>
                <tr><td>Fee</td><td>{detail.amount != null ? `₹${detail.amount}` : "Free"}</td></tr>
              </tbody>
            </table>
            <div className="modal-actions">
              {enrolledCourseIds.has(detail.id) ? (
                <span className="badge badge-green" style={{ padding: "8px 16px" }}>
                  Already Enrolled
                </span>
              ) : (
                <button
                  className="btn-primary"
                  onClick={() => { enrol(detail); setDetail(null); }}
                >
                  Enrol Now
                </button>
              )}
              <button className="btn-ghost" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
