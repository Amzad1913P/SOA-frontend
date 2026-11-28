import { useState } from "react";
import CourseList from "./student/CourseList";
import MyEnrollments from "./student/MyEnrollments";
import MyPayments from "./student/MyPayments";
import MyFeedback from "./student/MyFeedback";

export default function StudentDashboard({ onSignOut }) {
  const [tab, setTab] = useState("courses");

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-brand">
          <span className="brand-dot" />
          <span className="brand-name">CoursePortal</span>
          <span className="role-badge student">Student</span>
        </div>
        <nav className="dash-nav">
          <button
            className={tab === "courses" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("courses")}
          >
            Browse Courses
          </button>
          <button
            className={tab === "enrollments" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("enrollments")}
          >
            Enrolld Courses
          </button>
          <button
            className={tab === "payments" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("payments")}
          >
            My Payments
          </button>
          <button
            className={tab === "feedback" ? "nav-btn active" : "nav-btn"}
            onClick={() => setTab("feedback")}
          >
            Feedback
          </button>
        </nav>
        <button className="btn-signout" onClick={onSignOut}>Sign out</button>
      </header>

      <main className="dash-body">
        {tab === "courses" && <CourseList />}
        {tab === "enrollments" && <MyEnrollments />}
        {tab === "payments" && <MyPayments />}
        {tab === "feedback" && <MyFeedback />}
      </main>
    </div>
  );
}
