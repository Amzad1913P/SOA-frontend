import { useState } from "react";
import AdminCourses from "./admin/AdminCourses";
import AdminEnrollments from "./admin/AdminEnrollments";
import AdminPayments from "./admin/AdminPayments";
import AdminFeedback from "./admin/AdminFeedback";
import AdminInstructors from "./admin/AdminInstructors";

export default function AdminDashboard({ onSignOut }) {
  const [tab, setTab] = useState("courses");

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-brand">
          <span className="brand-dot admin" />
          <span className="brand-name">CoursePortal</span>
          <span className="role-badge admin">Admin</span>
        </div>
        <nav className="dash-nav">
          <button
            className={tab === "courses" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("courses")}
          >
            Manage Courses
          </button>
          <button
            className={tab === "enrollments" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("enrollments")}
          >
            Enrollments
          </button>
          <button
            className={tab === "payments" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("payments")}
          >
            All Payments
          </button>
          <button
            className={tab === "feedback" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("feedback")}
          >
            Feedback
          </button>
          <button
            className={tab === "instructors" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("instructors")}
          >
            Instructors
          </button>
        </nav>
        <button className="btn-signout" onClick={onSignOut}>Sign out</button>
      </header>

      <main className="dash-body">
        {tab === "courses" && <AdminCourses />}
        {tab === "enrollments" && <AdminEnrollments />}
        {tab === "payments" && <AdminPayments />}
        {tab === "feedback" && <AdminFeedback />}
        {tab === "instructors" && <AdminInstructors />}
      </main>
    </div>
  );
}
