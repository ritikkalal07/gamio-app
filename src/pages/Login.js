import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import API from "../api/axios";
import AuthArt from "../components/AuthArt";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const requestedLocation = location.state?.from;
  const requestedPath = typeof requestedLocation === "string"
    ? requestedLocation
    : requestedLocation?.pathname
      ? `${requestedLocation.pathname}${requestedLocation.search || ""}${requestedLocation.hash || ""}`
      : null;
  const requestedAdminPath = requestedPath?.startsWith("/admin") ? requestedPath : null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await API.post("/login", {
        email,
        password,
      });

      const { token, user } = res.data;

      if (token && user) {
        if (requestedAdminPath && user.user_type !== "admin") {
          setMessage({
            type: "error",
            text: "This account does not have admin access. Sign in with an admin account or ask the database owner to grant the admin role.",
          });
          return;
        }

        localStorage.setItem("token", token);
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("username", user.username || user.name || "User");
        localStorage.setItem("user_type", user.user_type || "user");
        localStorage.setItem("email", user.email || "");

        setMessage({ type: "success", text: "Login successful!" });
        navigate(requestedAdminPath || requestedPath || (user.user_type === "admin" ? "/admin" : "/"), { replace: true });
      } else {
        setMessage({ type: "error", text: "Invalid response from server. Please try again." });
      }
    } catch (err) {
      console.error("Login error:", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Login failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth" aria-label="Sign in">
      <AuthArt quote="Your table's been waiting." cite="— every desk at Gamio, around 7pm" />
      <div className="auth__form">
        <div className="auth__panel">
          <span className="eyebrow">Welcome back</span>
          <h1 style={{ marginTop: 8 }}>Sign in</h1>
          <p className="muted" style={{ marginTop: 8 }}>
            Players and administrators sign in here.
          </p>

          <form className="stack" style={{ marginTop: 26 }} onSubmit={handleLogin}>
            {message.text && (
              <div className={`notice ${message.type === "success" ? "notice--ok" : "notice--bad"}`} role="status">
                {message.text}
              </div>
            )}
            <label className="field">
              <span className="field__label">Email</span>
              <input
                className="input"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Password</span>
              <input
                className="input"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <div className="auth__links">
              <Link to="/forgot">Forgot password?</Link>
            </div>
            <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"} <ArrowRight />
            </button>
          </form>

          <p className="muted" style={{ marginTop: 20 }}>
            New to Gamio? <Link to="/register">Create an account</Link>
          </p>
          <p className="muted" style={{ marginTop: 10 }}>
            Need the console? <Link to="/admin">Admin console sign in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Login;
