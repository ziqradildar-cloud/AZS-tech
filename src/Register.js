import { useState } from "react";
import api from "./api";

function Register({ onRegisterSuccess, goToLogin }) {
  const [step, setStep] = useState("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitDetails = async () => {
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/auth/register", {
        full_name: fullName,
        email,
        phone,
        password,
      });
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/auth/verify-register", { email, code });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onRegisterSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setError("");
    try {
      await api.post("/api/auth/resend-otp", { email, purpose: "register" });
      setError("A new code has been sent.");
    } catch (err) {
      setError("Could not resend code");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 420 }}>
      <div className="card p-4 shadow">
        <div className="text-center mb-4">
          <h2>Create Citizen Account</h2>
        </div>

        {error && <div className="alert alert-warning py-2">{error}</div>}

        {step === "details" && (
          <>
            <input
              className="form-control mb-2"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              className="form-control mb-2"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="form-control mb-2"
              placeholder="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              className="form-control mb-3"
              placeholder="Password (min 8 characters)"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              className="btn btn-primary w-100 mb-2"
              onClick={submitDetails}
              disabled={loading || !fullName || !email || !password}
            >
              {loading ? "Please wait..." : "Register"}
            </button>
            <button className="btn btn-link w-100" onClick={goToLogin}>
              Already have an account? Login
            </button>
          </>
        )}

        {step === "otp" && (
          <>
            <p className="text-muted">
              Enter the 6-digit code sent to <strong>{email}</strong>
            </p>
            <input
              className="form-control mb-3"
              placeholder="6-digit code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            <button
              className="btn btn-success w-100 mb-2"
              onClick={submitOtp}
              disabled={loading || code.length !== 6}
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
            <button className="btn btn-link w-100" onClick={resendOtp}>
              Resend code
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Register;
