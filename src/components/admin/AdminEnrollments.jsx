import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [courseMap, setCourseMap] = useState({});
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [rawDebug, setRawDebug] = useState(null); // shows raw response for debugging

  const courseMapRef = useRef({});
  const token = () => localStorage.getItem("token");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchCourse = async (courseid) => {
    if (courseMapRef.current[courseid]) return courseMapRef.current[courseid];
    try {
      const res = await axios.get(`/Course/getcourse/${courseid}`, {
        headers: { Token: token() }
      });
      if (Number(res.data.code) === 200 && res.data.task) {
        return res.data.task;
      }
    } catch { /* ignore */ }
    return null;
  };

  const fetchEnrollments = async () => {
    setMessage("");
    setRawDebug(null);
    try {
      const res = await axios.get("/enrolment/getallenroled", {
        headers: { token: token() }
      });

      // Log raw response to help debug
      console.log("getallenroled raw response:", res.data);
      setRawDebug(res.data);

      // Handle all possible response shapes:
      // Shape A: raw array         → getAllEnroled() after backend fix
      // Shape B: { code, enrolments } → getEnroled() (current backend)
      // Shape C: { message }       → access denied or error
      let list = [];

      if (Array.isArray(res.data)) {
        // Shape A — plain list, backend fix applied
        list = res.data;
      } else if (res.data && (res.data.code === "200" || res.data.code === 200)) {
        // Shape B — wrapped response
        list = res.data.enrolments || [];
      } else {
        // Shape C — error or access denied
        setMessage(
          res.data?.message ||
          "Could not load enrollments. Check that the backend getallenroled endpoint calls getAllEnroled()."
        );
        return;
      }

      if (list.length === 0) {
        setEnrollments([]);
        setCourseMap({});
        courseMapRef.current = {};
        return;
      }

      // Fetch course details for all unique courseids
      const freshMap = {};
      await Promise.all(
        [...new Set(list.map((e) => e.courseid))].map(async (cid) => {
          const course = await fetchCourse(cid);
          if (course) freshMap[cid] = course;
        })
      );

      courseMapRef.current = freshMap;
      setCourseMap(freshMap);
      setEnrollments(list);

    } catch (err) {
      console.error("getallenroled error:", err);
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    }
  };

  useEffect(() => { fetchEnrollments(); }, []);

  const dropout = async (courseid, courseName) => {
    if (!window.confirm("Remove this enrollment?")) return;
    try {
      const res = await axios.delete("/enrolment/dropout", {
        headers: { token: token() },
        data: { courseid: Number(courseid) }
      });
      showToast(`✓ Enrollment in ${courseName ?? `Course #${courseid}`} removed.`);
      fetchEnrollments();
    } catch (err) {
      setMessage(err.response?.data?.message || "Operation failed.");
    }
  };

  return (
    <div className="panel">
      {toast && <div className="toast toast-success">{toast}</div>}

      <div className="panel-header">
        <h2>All Enrollments</h2>
        <button className="btn-ghost" onClick={fetchEnrollments}>Refresh</button>
      </div>

      {message && <p className="msg-info">{message}</p>}

      {/* Debug panel — remove once confirmed working */}
      {rawDebug !== null && enrollments.length === 0 && (
        <details style={{ margin: "8px 0", fontSize: 13 }}>
          <summary style={{ cursor: "pointer", color: "#6b7280" }}>
            Debug: raw API response
          </summary>
          <pre style={{
            background: "#f9fafb", border: "1px solid #e5e7eb",
            borderRadius: 8, padding: 12, overflowX: "auto",
            fontSize: 12, color: "#374151"
          }}>
            {JSON.stringify(rawDebug, null, 2)}
          </pre>
        </details>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Enroll ID</th>
              <th>User ID</th>
              <th>Course Name</th>
              <th>Code</th>
              <th>Instructor</th>
              <th>Fee (₹)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.length > 0 ? enrollments.map((e) => {
              const course = courseMap[e.courseid];
              return (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.userid}</td>
                  <td>{course?.name ?? `Course #${e.courseid}`}</td>
                  <td>
                    {course
                      ? <span className="badge">{course.coursecode}</span>
                      : <span className="badge">#{e.courseid}</span>}
                  </td>
                  <td>{course?.instructor ?? "—"}</td>
                  <td>{course?.amount != null ? `₹${course.amount}` : "Free"}</td>
                  <td>
                    <button
                      className="btn-danger sm"
                      onClick={() => dropout(e.courseid, course?.name)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="7" className="empty-cell">No enrollments found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
