import { useState } from "react";
import api from "./api";

function Login({ onLoginSuccess, goToRegister }) {
  const [step, setStep] = useState("credentials"); // "credentials" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitCredentials = async () => {
    setError("");
    setLoading(true);
    try {
      await api.post("/api/auth/login", { email, password });
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/auth/verify-login", { email, code });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onLoginSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setError("");
    try {
      await api.post("/api/auth/resend-otp", { email, purpose: "login" });
      setError("A new code has been sent.");
    } catch (err) {
      setError("Could not resend code");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 420 }}>
      <div className="card p-4 shadow">
        <div className="text-center mb-4">
          <h2>Digital Citizen Service Center</h2>
          <p className="text-muted">Smart Complaint Management Portal</p>
        </div>

        {error && <div className="alert alert-warning py-2">{error}</div>}

        {step === "credentials" && (
          <>
            <input
              className="form-control mb-3"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              className="form-control mb-3"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              className="btn btn-primary w-100 mb-2"
              onClick={submitCredentials}
              disabled={loading || !email || !password}
            >
              {loading ? "Please wait..." : "Login"}
            </button>
            <button className="btn btn-link w-100" onClick={goToRegister}>
              Need an account? Register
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
              {loading ? "Verifying..." : "Verify & Login"}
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

export default Login;
