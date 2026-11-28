import { useState, useEffect } from "react";
import axios from "axios";

export default function MyPayments() {
  const [payments, setPayments] = useState([]);
  // courseMap: { [courseid]: Course }
  const [courseMap, setCourseMap] = useState({});
  // enrolMap: { [enrolmentid]: Enrolment } — to get courseid from enrolmentid
  const [enrolMap, setEnrolMap] = useState({});
  const [message, setMessage] = useState("");

  const token = () => localStorage.getItem("token");

  const fetchCourse = async (courseid, map) => {
    if (map[courseid]) return map[courseid];
    try {
      const res = await axios.get(`/Course/getcourse/${courseid}`, {
        headers: { Token: token() }
      });
      if (Number(res.data.code) === 200) return res.data.task || null;
    } catch { /* ignore */ }
    return null;
  };

  const fetchPayments = async () => {
    try {
      const res = await axios.get("/Payment/getuserpayments", {
        headers: { token: token() }
      });
      const list = res.data.payments || [];
      setPayments(list);
      setMessage("");

      // Also fetch enrollments once to get courseid per enrolmentid
      const enrolRes = await axios.get("/enrolment/getenroled", {
        headers: { token: token() }
      });
      const enrolCode = enrolRes.data.code === "200" || enrolRes.data.code === 200 ? 200 : 0;
      const enrols = enrolCode === 200 ? (enrolRes.data.enrolments || []) : [];

      // Build enrolment map: { enrolmentid: enrolment }
      const newEnrolMap = {};
      enrols.forEach((e) => { newEnrolMap[e.id] = e; });
      setEnrolMap(newEnrolMap);

      // Build course map for all unique courseids found in those enrolments
      const neededCourseIds = [
        ...new Set(
          list
            .map((p) => newEnrolMap[p.enrolmentid]?.courseid)
            .filter(Boolean)
        )
      ];

      const newCourseMap = {};
      await Promise.all(
        neededCourseIds.map(async (cid) => {
          const course = await fetchCourse(cid, newCourseMap);
          if (course) newCourseMap[cid] = course;
        })
      );
      setCourseMap(newCourseMap);

    } catch (err) {
      setMessage(err.response?.data?.message || "Cannot load payment history.");
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const statusClass = (s) => {
    if (s === "paid") return "badge-green";
    if (s === "pending") return "badge-yellow";
    return "badge-red";
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>My Payment History</h2>
        <button className="btn-ghost" onClick={fetchPayments}>Refresh</button>
      </div>

      {message && <p className="msg-info">{message}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Course Name</th>
              <th>Code</th>
              <th>Instructor</th>
              <th>Enroll ID</th>
              <th>Amount (₹)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.length > 0 ? payments.map((p) => {
              const enrol = enrolMap[p.enrolmentid];
              const course = enrol ? courseMap[enrol.courseid] : null;
              return (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{course?.name ?? `Course #${enrol?.courseid ?? "?"}`}</td>
                  <td>
                    {course
                      ? <span className="badge">{course.coursecode}</span>
                      : "—"}
                  </td>
                  <td>{course?.instructor ?? "—"}</td>
                  <td>{p.enrolmentid}</td>
                  <td>₹{p.amount}</td>
                  <td>
                    <span className={`badge ${statusClass(p.status)}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan="7" className="empty-cell">No payment records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
