import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { Link, useLocation, useNavigate } from "react-router";
import { auth } from "../firebase.js";
import { useAuth } from "../hooks/useAuth.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { authErrorMessage } from "../authErrors.js";

function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const online = useOnlineStatus();
  const goTo = location.state?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!online) {
      setError("You need a connection to log in.");
      return;
    }

    setBusy(true);

    try {
      await login(email, password);
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setMessage("");

    if (!online) {
      setError("You need a connection to reset your password.");
      return;
    }

    const emailAddress = email.trim();

    if (!emailAddress) {
      setError("Enter your email address first.");
      return;
    }

    setResetBusy(true);

    try {
      await sendPasswordResetEmail(auth, emailAddress);
      setMessage("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setResetBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setMessage("");

    if (!online) {
      setError("You need a connection to log in.");
      return;
    }

    setBusy(true);

    try {
      await loginWithGoogle();
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Log in</h2>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button
          type="button"
          className="link auth-link"
          onClick={handleForgotPassword}
          disabled={resetBusy || !online}
        >
          {resetBusy ? "Sending…" : "Forgot password?"}
        </button>

        {!online && (
          <p className="muted" role="status">
            You need a connection to log in or reset your password.
          </p>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="success-message" role="status">
            {message}
          </p>
        )}

        <button type="submit" className="btn" disabled={busy || !online}>
          {busy ? "Logging in…" : "Log in"}
        </button>

        <button
          type="button"
          className="btn btn-outline"
          onClick={handleGoogle}
          disabled={busy || !online}
        >
          {busy ? "Connecting…" : "Continue with Google"}
        </button>

        <p className="muted">
          No account?{" "}
          <Link to="/register" state={location.state}>
            Register
          </Link>
        </p>
      </form>
    </section>
  );
}

export default LoginPage;
