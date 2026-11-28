import { useState, useEffect, useRef } from "react";
import axios from "axios";
import MakePayment from "./MakePayment";

export default function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [courseMap, setCourseMap] = useState({});
  // Set of enrolmentids that already have a payment recorded
  const [paidEnrolmentIds, setPaidEnrolmentIds] = useState(new Set());
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [payingFor, setPayingFor] = useState(null); // { enrolment, course }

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

  const fetchPaidIds = async () => {
    try {
      const res = await axios.get("/Payment/getuserpayments", {
        headers: { token: token() }
      });
      const payments = res.data.payments || [];
      // Build a Set of enrolmentids that already have at least one payment
      return new Set(payments.map((p) => p.enrolmentid));
    } catch {
      return new Set();
    }
  };

  const fetchEnrollments = async () => {
    setMessage("");
    try {
      // Fetch enrollments and paid IDs in parallel
      const [enrolRes, paidIds] = await Promise.all([
        axios.get("/enrolment/getenroled", { headers: { token: token() } }),
        fetchPaidIds()
      ]);

      const code = String(enrolRes.data.code);
      if (code !== "200") {
        setMessage(enrolRes.data.message || "Could not load enrollments.");
        return;
      }

      const list = enrolRes.data.enrolments || [];
      setPaidEnrolmentIds(paidIds);

      // Build fresh course map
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
      setMessage(err.response?.data?.message || "Cannot connect to server.");
    }
  };

  useEffect(() => { fetchEnrollments(); }, []);

  const dropout = async (courseid, courseName) => {
    try {
      const res = await axios.delete("/enrolment/dropout", {
        headers: { token: token() },
        data: { courseid: Number(courseid) }
      });
      showToast(`✓ Dropped out of ${courseName ?? `Course #${courseid}`} successfully.`);
      setMessage("");
      fetchEnrollments();
    } catch (err) {
      setMessage(err.response?.data?.message || "Drop failed.");
    }
  };

  return (
    <div className="panel">
      {toast && <div className="toast toast-success">{toast}</div>}

      <div className="panel-header">
        <h2>My Enrollments</h2>
        <button className="btn-ghost" onClick={fetchEnrollments}>Refresh</button>
      </div>

      {message && <p className="msg-info">{message}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Enroll ID</th>
              <th>Course Name</th>
              <th>Code</th>
              <th>Instructor</th>
              <th>Capacity</th>
              <th>Fee (₹)</th>
              <th>Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.length > 0 ? enrollments.map((e) => {
              const course = courseMap[e.courseid];
              const alreadyPaid = paidEnrolmentIds.has(e.id);
              return (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{course?.name ?? `Course #${e.courseid}`}</td>
                  <td>
                    {course
                      ? <span className="badge">{course.coursecode}</span>
                      : <span className="badge">#{e.courseid}</span>}
                  </td>
                  <td>{course?.instructor ?? "—"}</td>
                  <td>{course?.capacity ?? "—"}</td>
                  <td>{course?.amount != null ? `₹${course.amount}` : "Free"}</td>
                  <td>
                    {alreadyPaid ? (
                      <span className="badge badge-green">Paid</span>
                    ) : course?.amount > 0 ? (
                      <button
                        className="btn-primary sm"
                        onClick={() => setPayingFor({ enrolment: e, course })}
                      >
                        Pay Fee
                      </button>
                    ) : (
                      <span className="badge badge-green">Free</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-danger sm"
                      onClick={() => dropout(e.courseid, course?.name)}
                    >
                      Drop Out
                    </button>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="8" className="empty-cell">No enrollments yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {payingFor && (
        <MakePayment
          enrolment={payingFor.enrolment}
          course={payingFor.course}
          onClose={() => setPayingFor(null)}
          onPaid={(msg) => {
            showToast(msg);
            setPayingFor(null);
            fetchEnrollments();
          }}
        />
      )}
    </div>
  );
}
