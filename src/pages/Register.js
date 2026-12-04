import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import API from "../api/axios";
import AuthArt from "../components/AuthArt";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("register"); 
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await API.post("/register", {
        name: formData.fullname, 
        email: formData.email,
        password: formData.password,
      });

      setMessage({ type: "success", text: res.data.message || "OTP sent!" });
      setStep("otp");
    } catch (err) {
      if (err.response?.data?.accountPendingVerification) {
        setStep("otp");
      }
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Couldn't reach the registration service. Check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await API.post("/verify-otp", {
        email: formData.email,
        otp,
      });

      setMessage({
        type: "success",
        text: res.data.message || "OTP verified successfully!",
      });

      setTimeout(() => navigate("/Login"), 1500);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Couldn't verify the code. Check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await API.post("/resend-signup-otp", { email: formData.email });
      setMessage({ type: "success", text: res.data.message || "OTP resent!" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Couldn't resend the code. Check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth" aria-label={step === "register" ? "Create an account" : "Verify your email"}>
      <AuthArt quote="One account. Every table in town." cite="— and one wallet to pay for all of it" />
      <div className="auth__form">
        <div className="auth__panel">
          {step === "register" ? (
            <>
              <span className="eyebrow">Takes a minute</span>
              <h1 style={{ marginTop: 8 }}>Create your account</h1>
              <p className="muted" style={{ marginTop: 8 }}>
                Register to browse venues and book games.
              </p>

              <form className="stack" style={{ marginTop: 26 }} onSubmit={handleRegister}>
                <label className="field">
                  <span className="field__label">Your name</span>
                  <input
                    className="input"
                    type="text"
                    id="fullname"
                    name="name"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={formData.fullname}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field__label">Email</span>
                  <input
                    className="input"
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field__label">Password</span>
                  <input
                    className="input"
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="new-password"
                    placeholder="Choose a password"
                    minLength={8}
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </label>
                <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={loading}>
                  {loading ? "Sending verification..." : "Create account"} <ArrowRight />
                </button>
              </form>
            </>
          ) : (
            <>
              <span className="eyebrow">One last step</span>
              <h1 style={{ marginTop: 8 }}>Verify your email</h1>
              <p className="muted" style={{ marginTop: 8 }}>
                Enter the verification code sent to {formData.email}.
              </p>

              <form className="stack" style={{ marginTop: 26 }} onSubmit={handleOtpVerify}>
                <label className="field">
                  <span className="field__label">Verification code</span>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    className="input"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter the code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </label>
                <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={loading}>
                  {loading ? "Verifying..." : "Verify email"} <ArrowRight />
                </button>
              </form>

              <p className="muted" style={{ marginTop: 18 }}>
                Didn&apos;t receive a code?{" "}
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="auth__text-button"
                  disabled={loading}
                >
                  Resend code
                </button>
              </p>
            </>
          )}

          {message.text && (
            <div
              className={`notice ${message.type === "success" ? "notice--ok" : "notice--bad"}`}
              role={message.type === "success" ? "status" : "alert"}
              style={{ marginTop: 18 }}
            >
              {message.text}
            </div>
          )}

          {step === "register" && (
            <p className="muted" style={{ marginTop: 20 }}>
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default Register;
