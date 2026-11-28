import { useState } from "react";
import AuthPage from "./components/AuthPage";
import StudentDashboard from "./components/StudentDashboard";
import AdminDashboard from "./components/AdminDashboard";
import "./App.css";

function App() {
  const [role, setRole] = useState(() => {
    const token = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");

    if (!token || !savedRole) {
      return null;
    }

    return savedRole === "2" ? "admin" : "student";
  });

  const handleAuthSuccess = (userRole) => {
    // backend uses role "2" for admin
    //endpoint http://localhost:5173/
    setRole(userRole === "2" ? "admin" : "student");
  };

  const handleSignOut = () => {
    localStorage.removeItem("token");
    setRole(null);
  };

  if (role === "admin") {
    return <AdminDashboard onSignOut={handleSignOut} />;
  }

  if (role === "student") {
    return <StudentDashboard onSignOut={handleSignOut} />;
  }

  return <AuthPage onAuthSuccess={handleAuthSuccess} />;
}

export default App;
