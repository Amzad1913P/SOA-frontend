import { useState } from "react";
import axios from "axios";

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("signin");
  const [message, setMessage] = useState("");

  // signin fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // signup fields
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regEmail, setRegEmail] = useState("");

  const switchMode = (m) => {
    setMode(m);
    setMessage("");
  };

  const handleSignin = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const response = await axios.post("/ms1/signin", { username, password });
      console.log("Signin response:", response.data);

      const code = Number(response.data.code);
      if (code === 200) {
        const token =
          response.data["JWT Token"] ||
          response.data["jwt token"] ||
          response.data.token;

        if (!token) {
          setMessage("Signin succeeded but no token returned.");
          return;
        }
        localStorage.setItem("token", token);

        // Decode JWT payload (base64) to extract role claim
        let role = "";
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          role = String(payload.role ?? "");
        } catch {
          role = response.data.role || "";
        }

        onAuthSuccess(role);
      } else {
        setMessage(response.data.message || "Invalid credentials.");
      }
    } catch (error) {
      console.error("Signin error:", error);
      setMessage(error.response?.data?.message || "Cannot connect to the server.");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const payload = {
        username: regUsername,
        password: regPassword,
        email: regEmail
      };
      const response = await axios.post("/ms1/signup", payload);
      console.log("Signup response:", response.data);

      const code = Number(response.data.code);
      if (code === 200) {
        setMessage("Account created! You can now sign in.");
        switchMode("signin");
        setRegUsername(""); setRegPassword(""); setRegEmail("");
      } else {
        setMessage(response.data.message || "Signup failed.");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setMessage(error.response?.data?.message || "Cannot connect to the server.");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-name">CoursePortal</span>
        </div>

        <h1>{mode === "signup" ? "Create account" : "Welcome back"}</h1>
        <p className="auth-sub">
          {mode === "signup"
            ? "Register to enroll in courses."
            : "Sign in to your account to continue."}
        </p>

        {/* Mode toggle */}
        <div className="toggle-row">
          <button
            type="button"
            className={mode === "signin" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => switchMode("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "signup" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => switchMode("signup")}
          >
            Sign up
          </button>
        </div>

        {/* ── SIGNIN FORM ── */}
        {mode === "signin" && (
          <form onSubmit={handleSignin} className="auth-form">
            <div className="field">
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
            <button type="submit" className="btn-primary full-width">
              Sign in as Student / Admin
            </button>
          </form>
        )}

        {/* ── SIGNUP FORM ── */}
        {mode === "signup" && (
          <form onSubmit={handleSignup} className="auth-form">
            <div className="field">
              <label>Username</label>
              <input
                type="text"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="Choose a username"
                required
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create password"
                required
              />
            </div>
            <button type="submit" className="btn-primary full-width">
              Create Account
            </button>
          </form>
        )}

        {message && (
          <p className={message.includes("created") || message.includes("success") ? "msg-success" : "msg-error"}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
